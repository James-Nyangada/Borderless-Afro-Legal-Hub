import NewsletterSignup from './NewsletterSignup';

/** Homepage newsletter band (gold background). */
export default function InlineNewsletterForm() {
  return (
    <div className="mx-auto max-w-lg">
      <NewsletterSignup location="home" variant="gold" buttonLabel="Join Newsletter" />
    </div>
  );
}
