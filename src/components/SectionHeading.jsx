export default function SectionHeading({ index, title }) {
  return (
    <div className="section-heading">
      <span className="section-index">{index}</span>
      <h2>{title}</h2>
    </div>
  );
}
