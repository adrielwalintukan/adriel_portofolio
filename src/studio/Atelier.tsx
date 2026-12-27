import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Group, Mesh } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// Each mesh was exported at its own pivot. The existing React groups still drive all motion and hits.
type Part =
  | 'Portrait' | 'Windbreaker' | 'Sleeve' | 'Cuff' | 'Trouser' | 'Runner'
  | 'Calathea' | 'Pothos' | 'Drapery' | 'Joinery' | 'Coffee' | 'StillLife'

const Library = createContext<Group | null>(null)

function disposeParts(group: Group) {
  group.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.geometry.dispose()
    for (const material of [object.material].flat()) material.dispose()
  })
}

export function Atelier({ children }: { children: ReactNode }) {
  const [parts, setParts] = useState<Group | null>(null)
  useEffect(() => {
    let active = true
    let loaded: Group | undefined
    new GLTFLoader().load('/models/studio-details.glb', ({ scene }) => {
      if (!active) return disposeParts(scene)
      loaded = scene
      scene.traverse((object) => {
        if (object instanceof Mesh) object.castShadow = object.receiveShadow = true
      })
      setParts(scene)
    }, undefined, () => {
      // The procedural room and character remain usable offline.
    })
    return () => {
      active = false
      if (loaded) disposeParts(loaded)
    }
  }, [])
  return <Library.Provider value={parts}>{children}</Library.Provider>
}

type Vec3 = [number, number, number]

export function Detail({ name, children, ...transform }: {
  name: Part
  children?: ReactNode
  position?: Vec3
  rotation?: Vec3
  scale?: Vec3
}) {
  const parts = useContext(Library)
  // A mesh may appear on both arms or in several pots. Clones share the GPU buffers.
  const model = useMemo(() => parts?.getObjectByName(name)?.clone(), [parts, name])
  return model ? <primitive object={model} {...transform} /> : children
}
