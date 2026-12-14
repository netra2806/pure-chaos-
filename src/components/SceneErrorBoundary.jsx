import { Component } from 'react'

/**
 * Catches any error thrown inside the react-three-fiber tree (driver loss,
 * context creation failure, unsupported extensions) and renders a graceful
 * fallback instead of unmounting the whole page.
 */
export default class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.warn('[PURE CHAOS] WebGL scene failed, falling back to static mode:', error)
  }

  render() {
    if (this.state.failed) {
      return this.props.fallback ?? null
    }
    return this.props.children
  }
}
