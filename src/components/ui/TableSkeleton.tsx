'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';

export interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  hasHeader?: boolean;
}

export const TableSkeleton: React.FC<TableSkeletonProps> = ({
  rows = 5,
  columns = 5,
  hasHeader = true,
}) => {
  return (
    <Paper
      sx={{
        width: '100%',
        overflow: 'hidden',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Table>
        {hasHeader && (
          <TableHead>
            <TableRow sx={{ backgroundColor: 'action.hover' }}>
              {Array.from({ length: columns }).map((_, i) => (
                <TableCell key={`th-${i}`} sx={{ py: 1.5 }}>
                  <Skeleton
                    variant="text"
                    width={`${Math.max(40, 90 - i * 10)}%`}
                    height={24}
                  />
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
        )}
        <TableBody>
          {Array.from({ length: rows }).map((_, r) => (
            <TableRow
              key={`row-${r}`}
              sx={{ '&:last-child td': { border: 0 } }}
            >
              {Array.from({ length: columns }).map((_, c) => (
                <TableCell key={`cell-${r}-${c}`} sx={{ py: 2 }}>
                  <Skeleton
                    variant="text"
                    width={c === 0 ? '70%' : c === columns - 1 ? '40%' : '85%'}
                    height={20}
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
};
