import React from 'react';
import { Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { styled } from '@mui/system';
import { ExpandMore } from '@mui/icons-material';

// Custom styles for the Select component
const CustomSelect = styled(Select)(({ theme }) => ({
    backgroundColor: '#FFFFFF',
    border: '1px solid #D4D4D4',
    boxShadow: '0px 1px 2px 0px #1018280D',
    minWidth: '200px',
    fontSize: '14px',
    lineHeight: '24px',
    fontFamily: 'Roboto, sans-serif',
    fontWeight: '500',
    color: '#07080A',
    '& .MuiSelect-icon': {
        fontSize: '20px',
        color: '#D4D4D4',
    },
    '& .MuiInputBase-input': {
        padding: '8px 14px'
    },
}));

// Main component
const CustomSelectComponent = ({ value, handleChange, options }) => {
    return (
        <CustomSelect
            value={value}
            onChange={handleChange}
            IconComponent={ExpandMore}
        >
            {options.map((option) => (
                <MenuItem
                    key={option.value}
                    value={option.value}
                    sx={{
                        fontSize: '14px',
                        lineHeight: '24px',
                        fontFamily: 'Roboto, sans-serif',
                    }}>
                    {option.label}
                </MenuItem>
            ))}
        </CustomSelect>
    );
};

export default CustomSelectComponent;
