export function getAppRoot() {
  const root = document.querySelector('#app')

  if (!root) {
    throw new Error('No se encontró el elemento raíz #app')
  }

  return root
}
