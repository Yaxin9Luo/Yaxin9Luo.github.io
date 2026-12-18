  // Grazing light on the advancing bend. Leave type and paper untouched when flat.
  if(vAngle>0.){
    float rim=smoothstep(0.,.43,vAngle)*(1.-smoothstep(.45,.93,vAngle));
    float shade=smoothstep(.4,1.44,vAngle);
    col*=vec3(1.)-vec3(.345,.302,.215)*shade;
    col+=vec3(.056,.046,.033)*rim*(1.-uDark*.75);
    col*=1.-.063*smoothstep(.0,.11,vAngle)*(1.-smoothstep(.13,.30,vAngle));
  }
