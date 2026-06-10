import { Helmet } from 'react-helmet-async';

const SEO = ({ title, description, keywords }) => {
  const fullTitle = title ? `${title} | ShopSphere` : 'ShopSphere - Premium eCommerce';
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description || 'Shop premium products at ShopSphere'} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description || 'Shop premium products at ShopSphere'} />
      <meta property="og:type" content="website" />
    </Helmet>
  );
};

export default SEO;
