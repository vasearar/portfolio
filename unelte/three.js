/* Ce folosește fata din three.js. Din lista asta iese fata/lib/three.min.js, adică biblioteca fără tot ce nu se cheamă nicăieri.
   Se reface numai când fata/*.js cere ceva nou din three sau când se schimbă versiunea lui:
     npx esbuild unelte/three.js --bundle --minify --format=esm --alias:three=./fata/lib/three.module.js --legal-comments=none --outfile=fata/lib/three.min.js
   Restul sitului n-are nevoie de niciun pas de construire. */
export { BufferAttribute, BufferGeometry, CubeTexture, CustomBlending, DoubleSide, DynamicDrawUsage, Euler, Group, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBuffer, InterleavedBufferAttribute, LinearMipmapLinearFilter, LinearSRGBColorSpace, MathUtils, Matrix3, Matrix4, MaxEquation, Mesh, NoColorSpace, NoToneMapping, OneFactor, PerspectiveCamera, PlaneGeometry, Points, RedFormat, Scene, ShaderMaterial, Texture, Vector2, Vector3, Vector4, WebGLRenderer } from 'three';
