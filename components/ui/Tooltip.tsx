'use client'

import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface TooltipProps {
  content: string
  children: React.ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
  delay?: number
}

export default function Tooltip({ content, children, side = 'top', delay = 400 }: TooltipProps) {
  const [visible, setVisible] = useState(false)
  const timer = useRef<NodeJS.Timeout>()

  const show = () => {
    timer.current = setTimeout(() => setVisible(true), delay)
  }

  const hide = () => {
    clearTimeout(timer.current)
    setVisible(false)
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  const positions = {
    top:    'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left:   'right-full top-1/2 -translate-y-1/2 mr-2',
    right:  'left-full top-1/2 -translate-y-1/2 ml-2',
  }

  return (
    <div className="relative inline-flex" onMouseEnter={show} onMouseLeave={hide}>
      {children}
      {visible && (
        <div
          className={cn(
            'absolute z-50 pointer-events-none',
            'px-2 py-1 text-xs font-medium rounded-md whitespace-nowrap',
            'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900',
            'animate-fade-in',
            positions[side]
          )}
        >
          {content}
        </div>
      )}
    </div>
  )
}
