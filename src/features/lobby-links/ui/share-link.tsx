import React from 'react';
import { Button } from '@/shared/ui'; // Assuming Button component exists at the root of shared/ui

interface ShareLinkProps {
  lobbyId: string;
  baseUrl: string;
}

export const ShareLink: React.FC<ShareLinkProps> = ({ lobbyId, baseUrl }) => {
  const shareableLink = `${baseUrl}/lobby/${lobbyId}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareableLink).then(() => {
      // Optionally provide user feedback, e.g., a toast notification
      alert('Link copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy link: ', err);
      // Optionally provide user feedback for failure
      alert('Failed to copy link.');
    });
  };

  return (
    <div>
      {/* Link preview can be added here if needed, e.g., displaying the shareableLink */}
      {/* <p>Share this link: {shareableLink}</p> */}
      <Button onClick={handleCopyLink}>Copy Share Link</Button>
    </div>
  );
};