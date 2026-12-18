  // uBend is a unit normal in page coordinates, a moving crease and radius.
  // The two top pieces of tape land before the lower corner.
  float liftZ=0.;
  vAngle=0.;
  if(uBend.w>0.){
    float reach=max(0.,dot(vL,uBend.xy)-uBend.z), radius=uBend.w;
    float theta=min(reach/radius,1.38), tail=reach-radius*theta;
    d+=uBend.xy*(radius*sin(theta)+tail*cos(theta)-reach);
    liftZ=radius*(1.-cos(theta))+tail*sin(theta);
    vAngle=theta;
  }
