import Link from "next/link";

export default function ListNotFound() {
  return (
    <>
      <h1>This list is not available</h1>
      <p className="lede">It may have been deleted, or it belongs to another account.</p>
      <Link className="button button-primary" href="/lists">
        Back to your lists
      </Link>
    </>
  );
}
