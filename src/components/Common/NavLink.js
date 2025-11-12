import React from 'react';
import { Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { styled } from '@mui/system';

const StyledLink = styled(Typography)(({ active }) => ({
  color: active ? '#FF0100' : '#07080A',
  fontSize: '16px',
  lineHeight: '24px',
  textDecoration: 'none',
  '&:hover': {
    color: '#FF0100',
  },
  fontFamily: 'Roboto',
  fontWeight: '500',
  textTransform: 'uppercase',
  marginLeft: '16px',
  marginRight: '16px'
}));

const NavLink = ({ href, active, children }) => {
  return (
    <Link to={href} style={{ textDecoration: "none" }}>
      <StyledLink active={active}>
        {children}
      </StyledLink>
    </Link>
  );
};

export default NavLink;
