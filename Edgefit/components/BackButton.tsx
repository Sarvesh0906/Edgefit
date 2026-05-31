import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

interface BackButtonProps {
  href: string
  text: string
  onClick?: () => void
  className?: string
  variant?: 'default' | 'outline'
  showArrow?: boolean
}

export const BackButton = ({ 
  href, 
  text, 
  onClick, 
  className,
  variant = 'default',
  showArrow = true 
}: BackButtonProps) => {
  const buttonStyles = {
    default: "bg-brand-green hover:bg-green-700 shadow-lg hover:shadow-xl",
    outline: "border-brand-green text-brand-green hover:bg-brand-green hover:text-white"
  }

  return (
    <Button
      asChild
      variant={variant === 'outline' ? 'outline' : 'default'}
      className={`flex items-center w-fit transition-all duration-300 transform hover:-translate-x-1 z-50 ${buttonStyles[variant]} ${className || ''}`}
    >
      <Link
        href={href}
        onClick={onClick}
      >
        {showArrow && <ArrowLeft className="h-5 w-5" />}
        <span className="hidden sm:inline ml-2">{text}</span>
      </Link>
    </Button>
  )
} 
