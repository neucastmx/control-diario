'use client'

import { cn } from '@/lib/utils'

interface IconProps {
  name: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  filled?: boolean
  weight?: 300 | 400 | 500 | 600 | 700
  className?: string
}

const sizeMap = {
  xs: 'text-[18px] leading-[18px] w-[18px] h-[18px]',
  sm: 'text-[20px] leading-[20px] w-5 h-5',
  md: 'text-[22px] leading-[22px] w-[22px] h-[22px]',
  lg: 'text-[26px] leading-[26px] w-[26px] h-[26px]',
  xl: 'text-[30px] leading-[30px] w-[30px] h-[30px]',
}

export function Icon({ name, size = 'md', filled = false, weight = 400, className }: IconProps) {
  const opsz = size === 'xs' || size === 'sm' ? 20 : 24
  return (
    <span
      className={cn('material-symbols-rounded select-none', sizeMap[size], className)}
      style={{
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' ${weight}, 'GRAD' 0, 'opsz' ${opsz}`,
      }}
    >
      {name}
    </span>
  )
}

// Icon with rounded background container — Google-style
interface IconBoxProps {
  name: string
  size?: 'sm' | 'md' | 'lg'
  filled?: boolean
  className?: string
  bgClassName?: string
}

export function IconBox({ name, size = 'md', filled = false, className, bgClassName }: IconBoxProps) {
  const boxSize = { sm: 'w-7 h-7', md: 'w-9 h-9', lg: 'w-11 h-11' }
  const iconSize = { sm: 'xs' as const, md: 'sm' as const, lg: 'md' as const }
  return (
    <span className={cn('flex items-center justify-center rounded-2xl shrink-0', boxSize[size], bgClassName)}>
      <Icon name={name} size={iconSize[size]} filled={filled} className={className} />
    </span>
  )
}
