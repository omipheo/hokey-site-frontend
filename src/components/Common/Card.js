import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';

const CustomCard = ({ title, children }) => {
    return (
        <Card
            sx={{
                boxShadow: '0px 1px 2px 0px #1018280F, 0px 1px 3px 0px #1018281A',
                borderRadius: '4px',
            }}
        >
            <div
                style={{
                    backgroundColor: '#07080A',
                    color: 'white',
                    fontSize: '14px',
                    lineHeight: '16px',
                    fontFamily: 'Roboto',
                    fontWeight: '500',
                    textAlign: 'center',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-around'
                }}
            >
                {title}
            </div>
            <CardContent
                sx={{
                    backgroundColor: 'white',
                    padding: '8px !important',
                    height: '90px'
                }}
            >
                {children}
            </CardContent>
        </Card>
    );
};

export default CustomCard;
