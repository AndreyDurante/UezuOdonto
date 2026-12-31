export function Container({ children, className = '' }) {
  return (
    <div className={`w-full max-w-[1440px] mx-auto px-[20px] md:px-[40px] lg:px-[80px] ${className}`}>
      {children}
    </div>
  )
}
