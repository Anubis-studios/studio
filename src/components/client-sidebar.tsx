'use client';

import dynamic from 'next/dynamic';
import React from 'react';

// Dynamically import the MainSidebar component on the client side
const MainSidebar = dynamic(() => import('@/components/main-sidebar'), {
  ssr: false,
  // You can add a loading component here if you want
  // loading: () => <p>Loading Sidebar...</p>, 
});

const ClientSidebar = () => {
  return <MainSidebar />;
};

export default ClientSidebar;
