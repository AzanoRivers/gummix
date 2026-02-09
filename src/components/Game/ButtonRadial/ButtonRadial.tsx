interface ButtonRadialProps extends React.ComponentPropsWithRef<'button'> {
  children?: React.ReactNode;
}

/**
 * ButtonRadial Component - Reusable radial menu button with hover effect
 * Supports ref forwarding to the native button element (React 19+)
 * @extends React.ComponentPropsWithRef<'button'>
 * @author AzanoRivers
 * @example
 * <ButtonRadial className="top-[20%] left-[10%] bg-green-500" onClick={() => console.log('clicked')}>
 *   <Icon />
 * </ButtonRadial>
 */
export function ButtonRadial({ className = "", children, ref, ...rest }: ButtonRadialProps) {
  return (
    <button ref={ref} className={`absolute min-w-2 min-h-2 transition-all duration-150 ease-in-out hover:scale-110 bg-gumix-pink-light/20 p-2 rounded-full border-none outline-none focus:outline-none active:outline-none ${className}`} {...rest}>
      {children}
    </button>
  )
}