#include <algorithm>
#include <cmath>
using namespace std;
struct V{float x,y,z,r,g,b,u,v;};
extern "C" void draw(unsigned char*img,float*z,int w,int h,V*v,int*f,int count,unsigned char*tex){
for(int i=0;i<count;i+=3){
 V a=v[f[i]],b=v[f[i+1]],c=v[f[i+2]];
 float den=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);if(abs(den)<1e-5)continue;
 int xe=min(w-1,int(max({a.x,b.x,c.x}))),ye=min(h-1,int(max({a.y,b.y,c.y})));
 for(int y=max(0,int(min({a.y,b.y,c.y})));y<=ye;y++)for(int x=max(0,int(min({a.x,b.x,c.x})));x<=xe;x++){
 float l=((b.y-c.y)*(x-c.x)+(c.x-b.x)*(y-c.y))/den,m=((c.y-a.y)*(x-c.x)+(a.x-c.x)*(y-c.y))/den,n=1-l-m;if(l<0||m<0||n<0)continue;
 int p=y*w+x;float d=a.z*l+b.z*m+c.z*n;if(z[p]>=d)continue;z[p]=d;
 int u=int((a.u*l+b.u*m+c.u*n)*1024)&1023,t=int((a.v*l+b.v*m+c.v*n)*1024)&1023;
 for(int k=0;k<3;k++)img[p*3+k]=min(255.f,((&a.r)[k]*l+(&b.r)[k]*m+(&c.r)[k]*n)*tex[(1024*t+u)*3+k]);
 }
}}
