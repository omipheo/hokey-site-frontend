import React from 'react';
import { Box, Typography } from '@mui/material';
import { styled } from '@mui/system';

const ScoreContainer = styled(Box)({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    width: '100%',
});

const Text = styled(Typography)({
    fontSize: '32px',
    fontFamily: 'Roboto',
    fontWeight: '500',
    color: 'white'
})

const TeamName = styled(Text)({
    flex: 1,
    textAlign: 'right',
    color: 'red',
    textTransform: 'uppercase',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
});

const Score = styled(Text)({
    margin: '0 40px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
});

const TeamNameRight = styled(Text)({
    flex: 1,
    textAlign: 'left',
    color: 'red',
    textTransform: 'uppercase',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
});

const ScoreDisplay = ({ homeTeam, visitTeam }) => {
    return (
        <ScoreContainer>
            <TeamName>
                {homeTeam.name}
                <Text sx={{ marginRight: '40px' }}>{homeTeam.shot}</Text>
            </TeamName>
            <Score>
                {homeTeam.goal}
                <Text><br /></Text>
            </Score>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <Text>-</Text>
                <Text sx={{ color: 'red' }}>SOG</Text>
            </Box>
            <Score>
                {visitTeam.goal}
                <Text><br /></Text>
            </Score>
            <TeamNameRight>
                {visitTeam.name}
                <Text sx={{ marginLeft: '40px' }}>{visitTeam.shot}</Text>
            </TeamNameRight>
        </ScoreContainer>
    );
};

export default ScoreDisplay;
