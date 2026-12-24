import { createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { ReactStatusBadge } from '../react-components/ReactStatusBadge'
import { crossFrameworkBus } from './crossFrameworkBus'

/**
 * 将 React 19 组件封装为标准 Web Component (<react-status-badge>)
 * 采用 Shadow DOM 样式隔离 + CustomEvent 跨框架事件派发，满足标准化微组件集成范式。
 */
export function registerReactWebComponents(): void {
  if (typeof customElements === 'undefined') return
  if (customElements.get('react-status-badge')) return

  class ReactStatusBadgeElement extends HTMLElement {
    static get observedAttributes() {
      return ['label', 'status', 'count']
    }

    private root: Root | null = null
    private mountPoint: HTMLDivElement | null = null

    connectedCallback(): void {
      const shadow = this.shadowRoot ?? this.attachShadow({ mode: 'open' })
      if (!this.mountPoint) {
        this.mountPoint = document.createElement('div')
        shadow.appendChild(this.mountPoint)
      }
      this.root = createRoot(this.mountPoint)
      this.renderComponent()
      crossFrameworkBus.recordEvent('WebComponent', 'wc:connected', '<react-status-badge> Shadow DOM 挂载完成')
    }

    attributeChangedCallback(): void {
      this.renderComponent()
    }

    disconnectedCallback(): void {
      this.root?.unmount()
      this.root = null
    }

    private renderComponent(): void {
      if (!this.root) return
      const label = this.getAttribute('label') ?? '跨框架运行中'
      const status = (this.getAttribute('status') as 'online' | 'syncing' | 'warning') ?? 'online'
      const count = Number(this.getAttribute('count') ?? '0')

      this.root.render(
        createElement(ReactStatusBadge, {
          label,
          status,
          count,
          onPing: () => {
            crossFrameworkBus.recordEvent('WebComponent', 'wc:ping', `<react-status-badge> 触发心跳检测 (${label})`)
            this.dispatchEvent(
              new CustomEvent('badge-ping', {
                detail: { label, status, timestamp: Date.now() },
                bubbles: true,
                composed: true,
              }),
            )
          },
        }),
      )
    }
  }

  customElements.define('react-status-badge', ReactStatusBadgeElement)
}
