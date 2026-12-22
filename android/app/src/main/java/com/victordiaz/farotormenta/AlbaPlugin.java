package com.victordiaz.farotormenta;

import com.android.billingclient.api.*;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Collections;
import static com.android.billingclient.api.BillingClient.BillingResponseCode.*;
import static com.android.billingclient.api.BillingClient.ProductType.INAPP;

@CapacitorPlugin(name = "Alba")
public class AlbaPlugin extends Plugin {
    private static final String SKU = "guardian_del_alba";
    private BillingClient client;

    @Override public void load() {
        client = BillingClient.newBuilder(getContext())
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .setListener((result, purchases) -> {
                JSObject event = new JSObject();
                event.put("status", result.getResponseCode() == USER_CANCELED ? "cancelled" :
                    result.getResponseCode() == OK || result.getResponseCode() == ITEM_ALREADY_OWNED ? "refresh" : "unavailable");
                notifyListeners("updated", event);
            }).build();
    }

    private void connected(PluginCall call, Runnable next) {
        if (client.isReady()) { next.run(); return; }
        client.startConnection(new BillingClientStateListener() {
            public void onBillingSetupFinished(BillingResult r) {
                if (r.getResponseCode() == OK) next.run();
                else call.reject("Play unavailable");
            }
            public void onBillingServiceDisconnected() {}
        });
    }

    @PluginMethod public void restore(PluginCall call) {
        connected(call, () -> client.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(INAPP).build(), (r, purchases) -> {
                if (r.getResponseCode() != OK) { call.reject("Inventory unavailable"); return; }
                JSObject out = new JSObject();
                for (Purchase p : purchases) {
                    if (p.isSuspended() || p.getProductsList().size() != 1 ||
                        !SKU.equals(p.getProductsList().get(0).getProductId())) continue;
                    if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                        out.put("token", p.getPurchaseToken());
                        break;
                    }
                    out.put("pending", true);
                }
                call.resolve(out);
            }));
    }

    @PluginMethod public void price(PluginCall call) { details(call, false); }
    @PluginMethod public void buy(PluginCall call) { details(call, true); }

    private void details(PluginCall call, boolean buy) {
        if (buy && !BuildConfig.ALBA_CHECKOUT) { call.reject("Checkout disabled"); return; }
        QueryProductDetailsParams.Product product = QueryProductDetailsParams.Product.newBuilder()
            .setProductId(SKU).setProductType(INAPP).build();
        connected(call, () -> client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder()
            .setProductList(Collections.singletonList(product)).build(), (result, data) -> {
                if (result.getResponseCode() != OK || data.getProductDetailsList().size() != 1) {
                    call.reject("Product unavailable"); return;
                }
                ProductDetails item = data.getProductDetailsList().get(0);
                ProductDetails.OneTimePurchaseOfferDetails offer = item.getOneTimePurchaseOfferDetails();
                if (!SKU.equals(item.getProductId()) || offer == null || offer.getRentalDetails() != null ||
                    offer.getPreorderDetails() != null) { call.reject("Offer unavailable"); return; }
                JSObject out = new JSObject();
                out.put("price", offer.getFormattedPrice());
                out.put("enabled", BuildConfig.ALBA_CHECKOUT);
                if (!buy) { call.resolve(out); return; }
                String account = call.getString("account", "");
                if (!account.matches("[a-f0-9]{64}") || !offer.getFormattedPrice().equals(call.getString("price"))) {
                    call.reject("Refresh offer"); return;
                }
                BillingFlowParams.ProductDetailsParams.Builder line =
                    BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(item);
                if (offer.getOfferToken() != null && !offer.getOfferToken().isEmpty()) line.setOfferToken(offer.getOfferToken());
                BillingFlowParams flow = BillingFlowParams.newBuilder().setObfuscatedAccountId(account)
                    .setProductDetailsParamsList(Collections.singletonList(line.build())).build();
                getActivity().runOnUiThread(() -> {
                    int code = client.launchBillingFlow(getActivity(), flow).getResponseCode();
                    if (code == OK) call.resolve();
                    else if (code == ITEM_ALREADY_OWNED) {
                        out.put("restore", true);
                        call.resolve(out);
                    } else call.reject("Checkout unavailable");
                });
            }));
    }

    @Override protected void handleOnDestroy() {
        if (client != null) client.endConnection();
    }
}
