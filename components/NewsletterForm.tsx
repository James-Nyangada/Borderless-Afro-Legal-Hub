import NewsletterSignup from './NewsletterSignup';

/** Footer newsletter form (dark background). */
export default function NewsletterForm() {
  return (
    <div className="mx-auto mt-8 w-full max-w-md">
      <NewsletterSignup location="footer" variant="dark" />
    </div>
  );
}
