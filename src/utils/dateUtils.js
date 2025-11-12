import moment from 'moment-timezone';

export const convertToCanadaTime = (utcDate) => {
    const momentDate = moment(utcDate).tz('America/Toronto').format('YYYY-MM-DD HH:mm:ss');

    return momentDate;
}