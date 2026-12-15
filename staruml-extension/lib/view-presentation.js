/*
 * Presentation adapters for StarUML's native views. StarUML 7's UML
 * elements.js hard-codes the Interface and Artifact labels and omits the
 * name from Constraint notes. Native rendering and display modes still apply.
 */
const defs = require('./definitions')
const mu = require('./model-utils')
const inputs = require('./prompt-inputs')

const installed = new WeakSet()

function isConcept (model, concept) {
  return mu.typeName(model) === concept.metaclass &&
    mu.knowhereStereotypeName(model) === concept.stereotype
}

function useProfileLabel (viewType, concept) {
  const prototype = viewType?.prototype
  const nativeLabel = prototype?.getStereotypeLabelText
  if (typeof nativeLabel !== 'function') return

  prototype.getStereotypeLabelText = function (...args) {
    if (isConcept(this.model, concept)) return this.model.getStereotypeString()
    return nativeLabel.apply(this, args)
  }
}

function displayPolicyName (viewType, policy) {
  const prototype = viewType?.prototype
  const methods = ['sizeObject', 'drawObject']
  if (methods.some(method => typeof prototype?.[method] !== 'function')) return

  for (const method of methods) {
    const nativeRender = prototype[method]
    prototype[method] = function (...args) {
      if (!isConcept(this.model, policy) || mu.isBlank(this.model.name)) {
        return nativeRender.apply(this, args)
      }

      // The Constraint's native text includes the stereotype and specification.
      // Decorate it while sizing/drawing, then restore its serialized value.
      const text = this.text
      this.text = text ? this.model.name + '\n' + text : this.model.name
      try {
        return nativeRender.apply(this, args)
      } finally {
        this.text = text
      }
    }
  }
}

// The native Explorer drop path assigns the model before initialize(), then
// serializes the view as part of the creation operation (StarUML 7 factory).
// The project reader constructs views and loads their saved style directly.
function showInputsOnNewPromptView (viewType) {
  const prototype = viewType?.prototype
  const initialize = prototype?.initialize
  if (typeof initialize !== 'function') return
  prototype.initialize = function (...args) {
    const result = initialize.apply(this, args)
    if (inputs.declaresInputs(this.model)) {
      this.stereotypeDisplay = 'label'
      this.showProperty = false
      this.showMultiplicity = true
      this.suppressAttributes = false
    }
    return result
  }
}

function install (types) {
  if (installed.has(types)) return

  useProfileLabel(types.UMLInterfaceView, defs.conceptById('tool'))
  useProfileLabel(types.UMLArtifactView, defs.conceptById('prompt'))
  showInputsOnNewPromptView(types.UMLArtifactView)
  displayPolicyName(types.UMLConstraintView, defs.conceptById('policy'))
  installed.add(types)
}

module.exports = { install }
