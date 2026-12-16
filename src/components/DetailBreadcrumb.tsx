import { Link, useLocation } from '@umijs/max';
import { Breadcrumb } from 'antd';

type DetailBreadcrumbProps = {
  listPath: string;
  listLabel: string;
  backLabel: string;
  title: string;
};

export default function DetailBreadcrumb({
  listPath,
  listLabel,
  backLabel,
  title,
}: DetailBreadcrumbProps) {
  const { search } = useLocation();

  return (
    <Breadcrumb
      style={{ fontSize: 16 }}
      items={[
        {
          title: (
            <Link to={{ pathname: listPath, search }} title={backLabel}>
              {listLabel}
            </Link>
          ),
        },
        { title: <span aria-current="page">{title}</span> },
      ]}
    />
  );
}
