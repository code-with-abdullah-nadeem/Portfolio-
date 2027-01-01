// Who the site is about. Every page reads its name, links and contact details from here.
export const person = {
  name: 'Abdullah Nadeem',
  role: 'Full Stack and AI Developer',
  city: 'Lahore', country: 'PK',
  // Set CONTACT_EMAIL in the hosting settings. Without it the site shows no email links.
  email: process.env.CONTACT_EMAIL || '',
  booking: 'https://cal.com/abdullah-nadeem-nieniy/15min',
  studio: { name: 'AB Studios', url: 'https://studios.abonline.live/' },
  social: [
    ['GitHub', 'https://github.com/code-with-abdullah-nadeem'],
    ['GitLab', 'https://gitlab.com/abdullahnadeem2580'],
    ['LinkedIn', 'https://www.linkedin.com/in/abdullah-nadeem-se/'],
    ['Instagram', 'https://www.instagram.com/abdullahx__.20/'],
  ],
};
export const site = { url: 'https://www.abonline.live', updated: '2027-01-01' };
