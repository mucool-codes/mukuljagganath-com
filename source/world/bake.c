// Finds every visible face of the world and works out how light reaches it: open sky, the low sun, and each lamp,
// with light bouncing between blocks. gcc -O3 -march=native -fopenmp bake.c -lm -o bake && ./bake
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
#define NX 240
#define NY 1050
#define NZ 70
#define X0 -120
#define Y0 -130
#define Z0 -3
#define ID(x,y,z) (((size_t)(x)*NY+(y))*NZ+(z))
typedef uint8_t u8; typedef struct {float x,y,z;} v3;
typedef struct {short x,y,z; u8 d,m,l;} Face;
typedef struct {u8 id[8]; float v[8];} Lst;
u8 *G,*LG; int *F; Face *f; int nf=0; float *sky,*sun,*sk2,*su2; Lst *lp,*lb;
int nl; v3 lpos[256]; float lw[256],lr[256]; float alb[64];
const int DX[6]={1,-1,0,0,0,0},DY[6]={0,0,1,-1,0,0},DZ[6]={0,0,0,0,1,-1};
static inline int solid(int x,int y,int z){ if(x<0||x>=NX||y<0||y>=NY||z>=NZ) return 0; if(z<0) return 1; return G[ID(x,y,z)]!=0; }
// walk through the blocks; returns distance to the first one, or -1. water is a dim floor
static float march(float px,float py,float pz,float dx,float dy,float dz,float mx,int*hx,int*hy,int*hz,int*hd){
  int x=floorf(px),y=floorf(py),z=floorf(pz),sx=dx>0?1:-1,sy=dy>0?1:-1,sz=dz>0?1:-1;float ix=fabsf(1/(dx?dx:1e-9f)),iy=fabsf(1/(dy?dy:1e-9f)),iz=fabsf(1/(dz?dz:1e-9f));
  float tx=(dx>0?x+1-px:px-x)*ix,ty=(dy>0?y+1-py:py-y)*iy,tz=(dz>0?z+1-pz:pz-z)*iz,t=0;int d=0;
  while(t<mx){ if(tx<ty&&tx<tz){x+=sx;t=tx;tx+=ix;d=sx>0?1:0;} else if(ty<tz){y+=sy;t=ty;ty+=iy;d=sy>0?3:2;} else {z+=sz;t=tz;tz+=iz;d=sz>0?5:4;}
    if(x<0||x>=NX||y<0||y>=NY||z>=NZ) return -1; if(z<0){*hd=-2;return t;} if(G[ID(x,y,z)]){*hx=x;*hy=y;*hz=z;*hd=d;return t;} }
  return -1; }
static uint32_t rs(uint32_t*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return *s;}
static float rf(uint32_t*s){return (rs(s)>>8)/16777216.f;}
static void add(Lst*L,int id,float v){ if(!id||v<=0)return; int w=0; for(int i=0;i<8;i++){ if(L->id[i]==id){L->v[i]+=v;return;} if(!L->id[i]){L->id[i]=id;L->v[i]=v;return;} if(L->v[i]<L->v[w])w=i; } if(L->v[w]<v){L->id[w]=id;L->v[w]=v;} }
int main(){
  size_t N=(size_t)NX*NY*NZ; G=malloc(N);LG=malloc(N); FILE*q=fopen("grid.bin","rb");fread(G,1,N,q);fclose(q);q=fopen("light.bin","rb");fread(LG,1,N,q);fclose(q);
  q=fopen("lights.txt","r");fscanf(q,"%d",&nl);for(int i=1;i<=nl;i++)fscanf(q,"%f %f %f %f %f",&lpos[i].x,&lpos[i].y,&lpos[i].z,&lw[i],&lr[i]);int nm;fscanf(q,"%d",&nm);for(int i=0;i<nm;i++)fscanf(q,"%f",&alb[i]);fclose(q);
  // which air can be seen from outside, or from the path? flood from the sky and drop sealed holes
  u8*V=calloc(N,1);size_t*st=malloc(N*sizeof(size_t)),sp=0;for(int x=0;x<NX;x++)for(int y=0;y<NY;y++){size_t i=ID(x,y,NZ-1);if(!G[i]){V[i]=1;st[sp++]=i;}}
  while(sp){size_t i=st[--sp];int z=i%NZ,y=(i/NZ)%NY,x=i/NZ/NY;for(int d=0;d<6;d++){int a=x+DX[d],b=y+DY[d],c=z+DZ[d];if(a<0||a>=NX||b<0||b>=NY||c<0||c>=NZ)continue;size_t j=ID(a,b,c);if(!G[j]&&!V[j]){V[j]=1;st[sp++]=j;}}} free(st);
  F=malloc(N*6*sizeof(int));memset(F,255,N*6*sizeof(int));f=malloc(sizeof(Face)*6000000);
  for(int y=0;y<NY;y++)for(int d=0;d<6;d++)for(int x=0;x<NX;x++)for(int z=2;z<NZ;z++){ size_t i=ID(x,y,z);u8 m=G[i];if(!m)continue;int a=x+DX[d],b=y+DY[d],c=z+DZ[d];
    int wall=m==24; // the wall can be taken apart, so its front blocks keep every face
    if(a<0||a>=NX||b<0||b>=NY||c<0||c>=NZ)continue; size_t j=ID(a,b,c); int in=0; if(G[j]){if(wall&&G[j]==24&&d!=2&&d!=3)in=1;else continue;}else if(!V[j])continue; if(d==5&&z<=2)continue;
    // never seen from anywhere on the way: backs of far hills
    if(abs(x+X0)>70&&((x+X0>0&&d==0)||(x+X0<0&&d==1)))continue;
    f[nf]=(Face){x,y,z,d,in?29:m,LG[i]};F[i*6+d]=nf++; }
  printf("faces %d\n",nf);sky=calloc(nf,4);sun=calloc(nf,4);sk2=calloc(nf,4);su2=calloc(nf,4);lp=calloc(nf,sizeof(Lst));lb=calloc(nf,sizeof(Lst));
  // where the sun stands at dusk (first half) and at dawn (second half)
  #define SUNAT(y,ox,oy,oz) {int late=(y)+Y0>430;float el=late?.24f:.17f;float ax=late?.45f:-.34f,ay=late?.893f:.94f;ox=ax*cosf(el);oy=ay*cosf(el);oz=sinf(el);}
  #pragma omp parallel for schedule(dynamic,2048)
  for(int i=0;i<nf;i++){Face*e=f+i;float cx=e->x+.5f+DX[e->d]*.52f,cy=e->y+.5f+DY[e->d]*.52f,cz=e->z+.5f+DZ[e->d]*.52f;int a,b,c,d;uint32_t s=i*7919+17;
    float ox,oy,oz;SUNAT(e->y,ox,oy,oz);float nd=DX[e->d]*ox+DY[e->d]*oy+DZ[e->d]*oz;if(nd>0){float v=0;for(int k=0;k<4;k++){float u=.5f*(rf(&s)-.5f),w=.5f*(rf(&s)-.5f);float px=cx+(DX[e->d]?0:u),py=cy+(DY[e->d]?0:(DX[e->d]?u:w)),pz=cz+(DZ[e->d]?0:w);if(march(px,py,pz,ox+.02f*(rf(&s)-.5f),oy+.02f*(rf(&s)-.5f),oz+.02f*(rf(&s)-.5f),260,&a,&b,&c,&d)<0)v+=.25f;}su2[i]=v*nd;}
    for(int l=1;l<=nl;l++){float x=lpos[l].x-X0+.5f-cx,y=lpos[l].y-Y0+.5f-cy,z=lpos[l].z-Z0+.5f-cz,r2=x*x+y*y+z*z;if(r2>lr[l]*lr[l]||r2<1e-4f)continue;float r=sqrtf(r2);x/=r;y/=r;z/=r;float n=DX[e->d]*x+DY[e->d]*y+DZ[e->d]*z;if(n<=0)continue;float v=0;
      for(int k=0;k<3;k++){float jx=rf(&s)-.5f,jy=rf(&s)-.5f,jz=rf(&s)-.5f;float qx=x*r+jx*.9f,qy=y*r+jy*.9f,qz=z*r+jz*.9f,qr=sqrtf(qx*qx+qy*qy+qz*qz);if(march(cx,cy,cz,qx/qr,qy/qr,qz/qr,qr-.4f,&a,&b,&c,&d)<0)v+=1/3.f;}
      float fall=1-r/lr[l];add(&lb[i],l,v*n*lw[l]*34/(r2+3)*fall*fall);}
    lp[i]=lb[i];sun[i]=su2[i];}
  float*sd=malloc(nf*4);memcpy(sd,su2,nf*4);Lst*ld=malloc(nf*sizeof(Lst));memcpy(ld,lb,nf*sizeof(Lst));
  for(int it=0;it<3;it++){int RN=it==2?72:36;
    #pragma omp parallel for schedule(dynamic,2048)
    for(int i=0;i<nf;i++){Face*e=f+i;float cx=e->x+.5f+DX[e->d]*.52f,cy=e->y+.5f+DY[e->d]*.52f,cz=e->z+.5f+DZ[e->d]*.52f;uint32_t s=(i+1)*2654435761u+it*97;float S=0,U=0;Lst L=ld[i];int a,b,c,d;
      for(int k=0;k<RN;k++){float u=(k+rf(&s))/RN,ph=6.2831853f*rf(&s),r=sqrtf(u),h=sqrtf(1-u),p=r*cosf(ph),t=r*sinf(ph);float dx,dy,dz;if(DX[e->d]){dx=DX[e->d]*h;dy=p;dz=t;}else if(DY[e->d]){dy=DY[e->d]*h;dx=p;dz=t;}else{dz=DZ[e->d]*h;dx=p;dy=t;}
        float jx=.7f*(rf(&s)-.5f),jy=.7f*(rf(&s)-.5f);float px=cx+(DX[e->d]?0:jx),py=cy+(DY[e->d]?0:(DX[e->d]?jx:jy)),pz=cz+(DZ[e->d]?0:jy);
        float g=march(px,py,pz,dx,dy,dz,110,&a,&b,&c,&d);if(g<0){S+=dz>-.05f?1.f:.25f;continue;}if(d==-2){S+=.18f;continue;}int j=F[ID(a,b,c)*6+d];if(j<0)continue;float al=alb[f[j].m];S+=al*sky[j];U+=al*sun[j];for(int z=0;z<4;z++)if(lp[j].id[z])add(&L,lp[j].id[z],al*lp[j].v[z]/RN);}
      sk2[i]=S/RN;su2[i]=sd[i]+U/RN;lb[i]=L;}
    memcpy(sky,sk2,nf*4);memcpy(sun,su2,nf*4);memcpy(lp,lb,nf*sizeof(Lst));printf("bounce %d\n",it);}
  // drop what nobody can see from the valley the camera flies through
  u8*see=calloc(nf,1);
  #pragma omp parallel for schedule(dynamic,2048)
  for(int i=0;i<nf;i++){Face*e=f+i;float cx=e->x+.5f+DX[e->d]*.52f,cy=e->y+.5f+DY[e->d]*.52f,cz=e->z+.5f+DZ[e->d]*.52f;uint32_t s=(i+3)*2654435761u;int a,b,c,d;if(e->l||e->m==24||e->m==29){see[i]=1;continue;}
    for(int k=0;k<420&&!see[i];k++){float h=rf(&s),px=120+(rf(&s)*2-1)*(k%3?78:40),pz=3+h*h*56,py=cy+(k&1?-rf(&s)*230:-110+rf(&s)*260);if(py<0)continue;if(solid(px,py,pz))continue;float x=px-cx,y=py-cy,z=pz-cz,r=sqrtf(x*x+y*y+z*z);if(DX[e->d]*x+DY[e->d]*y+DZ[e->d]*z<=0)continue;if(march(cx,cy,cz,x/r,y/r,z/r,r-.1f,&a,&b,&c,&d)<0)see[i]=1;}}
  // spread the light smoothly over the corners, dark in the creases
  u8*o=malloc((size_t)nf*32);
  #pragma omp parallel for schedule(static)
  for(int i=0;i<nf;i++){Face*e=f+i;int ux,uy,uz,vx,vy,vz;if(DX[e->d]){ux=0;uy=1;uz=0;vx=0;vy=0;vz=1;}else if(DY[e->d]){ux=1;uy=0;uz=0;vx=0;vy=0;vz=1;}else{ux=1;uy=0;uz=0;vx=0;vy=1;vz=0;}
    Lst T={0};for(int k=0;k<8;k++)add(&T,lp[i].id[k],lp[i].v[k]);
    for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){int x=e->x+ux*a+vx*b,y=e->y+uy*a+vy*b,z=e->z+uz*a+vz*b;if(!solid(x,y,z)||x<0||y<0||z<0||x>=NX||y>=NY||z>=NZ)continue;int j=F[ID(x,y,z)*6+e->d];if(j>=0)for(int k=0;k<4;k++)add(&T,lp[j].id[k],lp[j].v[k]*.5f);}
    int A=0,B=0;float va=0,vb=0;for(int k=0;k<8;k++){if(T.v[k]>va){vb=va;B=A;va=T.v[k];A=T.id[k];}else if(T.v[k]>vb){vb=T.v[k];B=T.id[k];}}
    u8*w=o+(size_t)i*32;w[0]=e->x;w[1]=e->y&255;w[2]=e->y>>8;w[3]=e->z;w[4]=e->d;w[5]=e->m;w[6]=e->l?e->l:A;w[7]=B;
    for(int c=0;c<4;c++){int a=c&1?1:-1,b=c&2?1:-1;float S=0,U=0,P=0,Q=0;int n=0;
      for(int k=0;k<4;k++){int p=k&1?a:0,q2=k&2?b:0,x=e->x+ux*p+vx*q2,y=e->y+uy*p+vy*q2,z=e->z+uz*p+vz*q2;int fx=x+DX[e->d],fy=y+DY[e->d],fz=z+DZ[e->d];if(fz>=0&&solid(fx,fy,fz)){n++;continue;}if(x<0||y<0||z<0||x>=NX||y>=NY||z>=NZ)continue;int j=F[ID(x,y,z)*6+e->d];if(j<0)continue;n++;S+=sky[j];U+=sun[j];for(int h=0;h<8;h++){if(!lp[j].id[h])continue;if(lp[j].id[h]==A)P+=lp[j].v[h];if(lp[j].id[h]==B)Q+=lp[j].v[h];}}
      #define E(v,m) (u8)(255*sqrtf(fminf(1,fmaxf(0,(v)/n/(m))))+.5f)
      w[8+c]=E(S,1.1f);w[12+c]=E(U,1.4f);w[16+c]=E(P,9.f);w[20+c]=E(Q,9.f);}}
  int k2=0;for(int i=0;i<nf;i++)if(see[i]){if(k2!=i)memmove(o+(size_t)k2*32,o+(size_t)i*32,32);k2++;}printf("kept %d\n",k2);q=fopen("faces.bin","wb");fwrite(o,32,k2,q);fclose(q);return 0;}
