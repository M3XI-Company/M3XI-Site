import { BufferGeometry, Float32BufferAttribute, ShaderMaterial, DoubleSide, Vector3 } from 'three';
export function fin() {
  // Rounded edges, a milled face and an occluded centre.
  const profile = [
    [0, -0.39, -1.57, 0.12],
    [0.7, -0.39, -1.57, 0.18],
    [0.89, -0.39, -1.57, 0.32],
    [0.948, -0.39, -1.55, 0.64],
    [0.98, -0.34, -0.82, 0.88],
    [1, -0.18, -0.25, 1],
    [1, 0.18, 0.25, 1],
    [0.98, 0.34, 0.82, 0.88],
    [0.948, 0.39, 1.55, 0.64],
    [0.89, 0.39, 1.57, 0.32],
    [0.7, 0.39, 1.57, 0.18],
    [0, 0.39, 1.57, 0.12],
  ];
  const positions = [],
    normals = [],
    radial = [],
    surface = [],
    index = [],
    n = 48;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      x = Math.cos(a),
      z = Math.sin(a);
    for (const [j, [r, h, phi, ao]] of profile.entries()) {
      positions.push(r * x, h, r * z);
      normals.push(x * Math.cos(phi), Math.sin(phi), z * Math.cos(phi));
      radial.push(x, 0, z);
      surface.push(ao);
      const p = i * profile.length + j,
        q = ((i + 1) % n) * profile.length + j;
      if (j) index.push(p - 1, p, q - 1, q - 1, p, q);
    }
  }
  const geo = new BufferGeometry();
  for (const [name, data, size] of [
    ['position', positions, 3],
    ['normal', normals, 3],
    ['radial', radial, 3],
    ['occlusion', surface, 1],
  ]) {
    geo.setAttribute(name, new Float32BufferAttribute(data, size));
  }
  geo.setIndex(index);
  return geo;
}
export function metal() {
  return new ShaderMaterial({
    side: DoubleSide,
    uniforms: { tint: { value: new Vector3() } },
    vertexShader: `
      attribute vec3 radial;attribute float occlusion;
      varying vec3 N,R,P; varying vec2 S;
      void main(){
        mat3 frame=mat3(normalize(instanceMatrix[0].xyz),normalize(instanceMatrix[1].xyz),normalize(instanceMatrix[2].xyz));
        vec3 outward=frame*radial;
        N=normalMatrix*frame*normal;R=normalMatrix*outward;
        S=vec2(occlusion,.8+.2*dot(outward,normalize(instanceMatrix[3].xyz+vec3(.00001))));
        vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
        P=p.xyz+vec3(0.,0.,12.);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
    uniform vec3 tint; varying vec3 N,R,P; varying vec2 S;
    float shine(float x,float power){return pow(max(x,0.),power);}
    void main(){
      vec3 n=normalize(N),r=normalize(R);
      float light=dot(r,vec3(-.48,.80,.36));
      float edge=dot(r,vec3(.84,.48,.25));
      float side=dot(n,vec3(-.48,.80,.36));
      float depth=clamp(.66+.16*P.z+.06*P.y,.16,1.);
      float sky=clamp(.39+.50*light+.13*P.y+.10*P.z,.0,1.);
      float rim=shine(edge,6.)*.63+shine(-light,6.)*.36;
      vec3 deep=vec3(.042,.09,.31),blue=vec3(.17,.39,1.12),ice=vec3(.82,.94,1.15);
      vec3 color=mix(deep,blue,clamp(sky*1.7+rim,0.,1.));
      color=mix(color,ice,smoothstep(.46,1.20,sky+rim*.33));
      float shine1=shine(dot(n,normalize(vec3(-.53,.7,.63))),11.);
      float shine2=shine(dot(n,normalize(vec3(.98,.4,.32))),18.);
      float shine3=shine(dot(n,normalize(vec3(.1,-.65,.78))),22.);
      color=color*(.74+.25*side+.16*S.x)+vec3(.47,.51,.6)*(shine1+.9*shine2+.52*shine3);
      color+=vec3(.15,.23,.49)*shine(abs(r.x),5.)+.09*vec3(.1,.4,1.);
      color*=S.x*(.27+.84*depth)*(.42+.65*S.y);
      color+=vec3(.006,.014,.055)*(.5+S.x);

      vec3 lit=mix(tint*.23,tint,smoothstep(.0,.8,color.b));
      lit=mix(lit,vec3(.93,.97,1.12),smoothstep(.28,.9,color.r));
      vec3 toned=lit*min(1.,color.b*1.3)+color*.045;
      gl_FragColor=vec4(mix(color,toned,min(1., length(tint))),1.);
    }`,
  });
}
