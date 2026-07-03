import LunaToolbar, {
  LunaToolbarButton,
  LunaToolbarCheckbox,
  LunaToolbarSeparator,
  LunaToolbarSpace,
  LunaToolbarText,
} from 'luna-toolbar/react'
import { observer } from 'mobx-react-lite'
import ToolbarIcon from 'share/renderer/components/ToolbarIcon'
import { t } from 'common/util'
import Style from './Layout.module.scss'
import Tree from './Tree'
import Detail from './Detail'
import Screenshot, { IImage } from './Screenshot'
import className from 'licia/className'
import { useEffect, useRef, useState } from 'react'
import store from '../../store'
import copy from 'licia/copy'
import dataUrl from 'licia/dataUrl'
import each from 'licia/each'
import toNum from 'licia/toNum'
import toStr from 'licia/toStr'
import CopyButton from 'share/renderer/components/CopyButton'
import { xmlToDom } from '../../lib/util'
import { Document, Element } from '@xmldom/xmldom'
import loadImg from 'licia/loadImg'
import download from 'licia/download'
import toBool from 'licia/toBool'
import ImageViewer from 'luna-image-viewer'
import DomViewer from 'luna-dom-viewer'
import isEmpty from 'licia/isEmpty'
import filter from 'licia/filter'
import LunaSplitPane, { LunaSplitPaneItem } from 'luna-split-pane/react'

export default observer(function Layout() {
  const [image, setImage] = useState<IImage>({
    url: '',
    width: 0,
    height: 0,
  })
  const imageViewerRef = useRef<ImageViewer>(null)
  const domViewerRef = useRef<DomViewer>(null)
  const windowHierarchyRef = useRef('')
  const [hierarchy, setHierarchy] = useState<any>(null)
  const [selected, setSelected] = useState<Element | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const { target, layout } = store

  useEffect(() => {
    refresh()
  }, [])

  async function refresh() {
    if (!target || isLoading) {
      console.log('[Layout] skip refresh: target=' + !!target + ' isLoading=' + isLoading)
      return
    }

    setIsLoading(true)
    setErrorMsg(null)
    console.log('[Layout] refresh start, targetKey=' + target.key)
    try {
      console.log('[Layout] calling screencap...')
      const t0 = performance.now()
      const data = await main.screencap(target.key)
      console.log('[Layout] screencap done, data length=' + data.length + ' time=' + (performance.now() - t0).toFixed(0) + 'ms')
      const url = dataUrl.stringify(data, 'image/png')
      setHierarchy(null)
      setSelected(null)
      loadImg(url, (err, img) => {
        if (err) {
          console.log('[Layout] loadImg error:', err)
        } else if (img) {
          console.log('[Layout] image loaded: ' + img.width + 'x' + img.height)
          setImage({
            url,
            width: img.width,
            height: img.height,
          })
        }
      })
      console.log('[Layout] calling dumpLayout...')
      const t1 = performance.now()
      windowHierarchyRef.current = await main.dumpLayout(target.key)
      console.log('[Layout] dumpLayout done, xml length=' + windowHierarchyRef.current.length + ' time=' + (performance.now() - t1).toFixed(0) + 'ms')
      console.log('[Layout] xml preview:', windowHierarchyRef.current.substring(0, 500))
      let doc
      try {
        doc = xmlToDom(windowHierarchyRef.current)
        if (!doc || !doc.documentElement) {
          throw new Error('Parsed document has no root element')
        }
        console.log('[Layout] xmlToDom ok, rootTag=' + doc.documentElement.tagName + ' childNodes=' + doc.documentElement.childNodes.length)
      } catch (parseErr) {
        console.error('[Layout] xmlToDom failed:', parseErr)
        throw parseErr
      }
      console.log('[Layout] calling transformHierarchy...')
      transformHierarchy(doc)
      console.log('[Layout] setHierarchy...')
      setHierarchy(doc)
      console.log('[Layout] refresh complete!')
    } catch (err) {
      const msg = '布局加载失败: ' + (err as any).message
      console.error('[Layout] ' + msg, err)
      setErrorMsg(msg)
    }
    setIsLoading(false)
  }

  function save() {
    download(windowHierarchyRef.current, 'window_hierarchy.xml', 'text/xml')
  }

  function select(el: Element) {
    if (domViewerRef.current) {
      domViewerRef.current.select(el as any)
    }
    setSelected(el)
  }

  const hasImage = toBool(image.url)

  return (
    <div className="panel-with-toolbar">
      <LunaToolbar className="panel-toolbar">
        <ToolbarIcon
          icon="refresh"
          title={t('refresh')}
          onClick={refresh}
          disabled={!target}
        />
        <ToolbarIcon
          icon="save"
          title={t('save')}
          onClick={save}
          disabled={!windowHierarchyRef.current}
        />
        <LunaToolbarButton
          onClick={() => {}}
          disabled={!windowHierarchyRef.current}
        >
          <CopyButton
            className="toolbar-icon"
            onClick={() => copy(windowHierarchyRef.current)}
          />
        </LunaToolbarButton>
        <LunaToolbarSeparator />
        <ToolbarIcon
          icon="expand"
          title={t('expandAll')}
          onClick={() => domViewerRef.current?.expand(true)}
          disabled={!windowHierarchyRef.current}
        />
        <ToolbarIcon
          icon="collapse"
          title={t('collapseAll')}
          onClick={() => domViewerRef.current?.collapse(true)}
          disabled={!windowHierarchyRef.current}
        />
        <LunaToolbarCheckbox
          keyName="attribute"
          label={t('showAttr')}
          value={store.layout.attribute}
          onChange={(value) => (store.layout.attribute = value)}
        />
        <LunaToolbarSeparator />
        <ToolbarIcon
          icon="rotate-left"
          title={t('rotateLeft')}
          onClick={() => imageViewerRef.current?.rotate(-90)}
          disabled={!hasImage}
        />
        <ToolbarIcon
          icon="rotate-right"
          title={t('rotateRight')}
          onClick={() => imageViewerRef.current?.rotate(90)}
          disabled={!hasImage}
        />
        <ToolbarIcon
          icon="zoom-in"
          title={t('zoomIn')}
          onClick={() => imageViewerRef.current?.zoom(0.1)}
          disabled={!hasImage}
        />
        <ToolbarIcon
          icon="zoom-out"
          title={t('zoomOut')}
          onClick={() => imageViewerRef.current?.zoom(-0.1)}
          disabled={!hasImage}
        />
        <ToolbarIcon
          icon="original"
          title={t('actualSize')}
          onClick={() => imageViewerRef.current?.zoomTo(1)}
          disabled={!hasImage}
        />
        <ToolbarIcon
          icon="reset"
          title={t('reset')}
          onClick={() => imageViewerRef.current?.reset()}
          disabled={!hasImage}
        />
        <LunaToolbarCheckbox
          keyName="border"
          label={t('showBorder')}
          value={store.layout.border}
          onChange={(value) => (store.layout.border = value)}
        />
        <LunaToolbarSpace />
        <LunaToolbarText
          text={image.url ? `${image.width}x${image.height}` : ''}
        />
      </LunaToolbar>
      {errorMsg && (
        <div style={{ padding: 16, color: 'red', background: '#fff3f3', borderBottom: '1px solid #ffcccc' }}>
          {errorMsg}
        </div>
      )}
      <div className={className('panel-body', Style.body)}>
        <LunaSplitPane onResize={(weights) => layout.set('weights', weights)}>
          <LunaSplitPaneItem minSize={250} weight={layout.weights[0]}>
            <Tree
              hierarchy={hierarchy}
              isLoading={isLoading}
              onSelect={select}
              selected={selected}
              onDomViewerCreate={(domViewer) => {
                domViewer.expand()
                domViewerRef.current = domViewer
              }}
            />
          </LunaSplitPaneItem>
          <LunaSplitPaneItem minSize={200} weight={layout.weights[1]}>
            <Screenshot
              image={image}
              hierarchy={hierarchy}
              selected={selected}
              onImageViewerCreate={(imageViewer) =>
                (imageViewerRef.current = imageViewer)
              }
              onSelect={select}
            />
          </LunaSplitPaneItem>
          <LunaSplitPaneItem minSize={250} weight={layout.weights[2]}>
            <Detail selected={selected} />
          </LunaSplitPaneItem>
        </LunaSplitPane>
      </div>
    </div>
  )
})

function transformHierarchy(hierarchy: Document) {
  const transformRecursively = (el: Element) => {
    const bounds = el.getAttribute('bounds')
    if (bounds) {
      const match = bounds.match(/\[(\d+),(\d+)\]\[(\d+),(\d+)\]/)
      if (match) {
        const left = toNum(match[1])
        const top = toNum(match[2])
        const right = toNum(match[3])
        const bottom = toNum(match[4])
        el.setAttribute('x', toStr(left))
        el.setAttribute('y', toStr(top))
        el.setAttribute('width', toStr(right - left))
        el.setAttribute('height', toStr(bottom - top))
      }
    }

    const text = el.getAttribute('text')
    if (text && isEmpty(el.childNodes)) {
      el.appendChild(hierarchy.createTextNode(text))
    } else {
      each(el.childNodes, (child) => transformRecursively(child as Element))
      // for xpath compatibility with @xmldom/xmldom
      try {
        Object.defineProperty(el, 'children', {
          value: filter(el.childNodes, (child) => child.nodeType === 1),
          writable: true,
          configurable: true,
        })
      } catch {
        ;(el as any).children = filter(
          el.childNodes,
          (child) => child.nodeType === 1
        )
      }
    }
  }

  if (hierarchy.documentElement) {
    transformRecursively(hierarchy.documentElement)
  }
}
