type OfficialDeliveryHeadlineProps = {
  as: 'h1' | 'h2'
  id: string
  className?: string
}

export function OfficialDeliveryHeadline({
  as: Heading,
  id,
  className,
}: OfficialDeliveryHeadlineProps) {
  return (
    <Heading
      className={['official-delivery-headline', className].filter(Boolean).join(' ')}
      id={id}
    >
      <span className="delivery-headline-line">From discovery to sign-off, deliver with</span>{' '}
      <br />
      <span className="delivery-headline-accent">factual accuracy</span> and{' '}
      <span className="delivery-headline-accent">professional quality</span>.
    </Heading>
  )
}
