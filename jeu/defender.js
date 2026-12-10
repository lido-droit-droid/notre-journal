// Le vrai 4x4 du site (modeles/defender.glb), partagé par le garage et la route.
// Mis à l'échelle (4,6 m de long), posé au sol, l'avant vers -z.
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

let prom = null
const SIEGE = { conducteur: [-4.2, 8.7, -5.0], passager: [3.5, 8.7, -5.0] } // dans le repère du modèle (comme sur le site)

function charge() {
  if (prom) return prom
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder)
  prom = new Promise((res, rej) => L.load('modeles/defender.glb?v=2', gl => {
    const m = gl.scene
    m.getObjectByName('Plane072_329')?.removeFromParent()
    m.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const mt = o.material
      if (mt.name === 'glass') o.material = new T.MeshPhysicalMaterial({ color: '#dfe8ee', transparent: true, opacity: .1, roughness: .02, depthWrite: false })
      if (mt.name === 'PaletteMaterial001' || mt.name === 'Material.005') { mt.color.set('#5a0b12'); mt.metalness = .55; mt.roughness = .32 }
      if (mt.map) mt.map.anisotropy = 8 })
    const b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3())
    const k = 4.6 / Math.max(s.x, s.z)
    res({ m, c, min: b.min.y, k })
  }, undefined, rej))
  return prom
}

// renvoie un groupe : le 4x4 à l'échelle, l'avant vers -z, et ses sièges en mètres dans ce groupe
export async function defender() {
  const { m, c, min, k } = await charge()
  const pivot = new T.Group(), inner = m.clone(true)
  inner.position.set(-c.x, -min, -c.z); const mid = new T.Group(); mid.add(inner); mid.scale.setScalar(k); mid.rotation.y = Math.PI; pivot.add(mid)
  const siege = n => { const [x, y, z] = SIEGE[n]; return new T.Vector3((x - c.x) * k, (y - min) * k, (z - c.z) * k).applyAxisAngle(new T.Vector3(0, 1, 0), Math.PI) }
  pivot.userData.sieges = { conducteur: siege('conducteur'), passager: siege('passager') }
  return pivot
}
