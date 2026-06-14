/**
 * 404 Not Found Page
 */

import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-purple-600 px-4">
      <div className="text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-white mb-4">404</h1>
          <p className="text-3xl font-semibold text-white mb-4">Page Not Found</p>
          <p className="text-blue-100 text-lg mb-8">Sorry, the page you're looking for doesn't exist.</p>
        </div>
        <Link
          to="/dashboard"
          className="btn btn-primary text-lg px-8 py-4"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
