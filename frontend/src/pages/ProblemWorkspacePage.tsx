import React from 'react';
import { CatalogWorkspacePage } from './CatalogWorkspacePage';

// Every problem comes from the problem bank and is judged on the server.
export const ProblemWorkspacePage: React.FC<{ slug: string }> = ({ slug }) => (
  <CatalogWorkspacePage slug={slug} />
);