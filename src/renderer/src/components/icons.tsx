import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

function base(props: IconProps): IconProps {
  return {
    width: 16,
    height: 16,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    ...props,
  }
}

export function PlayIcon(props: IconProps) {
  return (
    <svg {...base({ ...props, fill: 'currentColor', stroke: 'none' })}>
      <path d="M5.2 3.4v9.2l7-4.6-7-4.6z" />
    </svg>
  )
}

export function StopIcon(props: IconProps) {
  return (
    <svg {...base({ ...props, fill: 'currentColor', stroke: 'none' })}>
      <rect x="4.2" y="4.2" width="7.6" height="7.6" rx="1.2" />
    </svg>
  )
}

export function SlowIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="8" cy="8" r="5.2" />
      <path d="M8 5.2V8l2 1.4" />
    </svg>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="5.2" y="4.2" width="7" height="8.2" rx="1.2" />
      <path d="M4.2 10.6H3.6A1.2 1.2 0 0 1 2.4 9.4V3.6A1.2 1.2 0 0 1 3.6 2.4h5.6a1.2 1.2 0 0 1 1.2 1.2v.6" />
    </svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" />
    </svg>
  )
}
