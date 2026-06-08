import React, { useEffect } from 'react';

interface AdBlockProps {
  slot?: string;
  format?: 'auto' | 'horizontal' | 'vertical' | 'rectangle';
  className?: string;
}

const AdBlock: React.FC<AdBlockProps> = ({ 
  slot = '8967424567', 
  format = 'auto',
  className = '' 
}) => {
  useEffect(() => {
    try {
      // Push the ad to AdSense
      (window as any).adsbygoogle = (window as any).adsbygoogle || [];
      (window as any).adsbygoogle.push({});
    } catch (e) {
      console.log('AdSense error:', e);
    }
  }, []);

  return (
    <div className={`ad-container ${className}`}>
      {/* AdSense Script - chargé une seule fois */}
      <script 
        async 
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3050836304844413"
        crossOrigin="anonymous"
      />
      
      {/* Ad Block */}
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-3050836304844413"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
};

export default AdBlock;
