import type { NextPage } from 'next';
import html from '../public/privacy-policy.html';

const PrivacyPage: NextPage = () => (
  <div
    className="privacy-policy rounded-xl bg-white p-4 text-black md:p-8"
    dangerouslySetInnerHTML={{ __html: html }}
  />
);

export default PrivacyPage;
