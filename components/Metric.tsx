import Link from "next/link";

interface Props {
  imgUrl: string;
  alt: string;
  value: string;
  title: string;
  href: string;
  textStyles: string;
  imgStyles: string;
  isAuthor: boolean;
}
const Metric = ({
  imgUrl,
  alt,
  value,
  title,
  href,
  textStyles,
  imgStyles,
  isAuthor,
}: Props) => {
  const metricContent = (
    <>
      <img
        src={imgUrl}
        width={16}
        height={16}
        alt={alt}
        className={`rounded-full object-contain ${imgStyles}`}
      />
      <p className={`${textStyles} flex items-center gap-1`}>
        {value}
        <span className={`small-regular line-clamp-1 ${isAuthor ? "max-sm:hidden": ""}`}>{title}</span>
      </p>
    </>
  );
  return href ? (
    <Link href={href}>{metricContent}</Link>
  ) : (
    <div className="flex-center gap-1">{metricContent}</div>
  );
};

export default Metric;
