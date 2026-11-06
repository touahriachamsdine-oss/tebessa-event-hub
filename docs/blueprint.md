# **App Name**: Tebessa Event Hub

## Core Features:

- User Authentication: User authentication and registration with multi-role support via NextAuth credentials backed by Neon PostgreSQL. App-user passwords are hashed, new accounts require approval, and privileged roles are assigned by an administrator.
- Event Management: Event management module allowing admins and organizers to create, edit, and manage events. Features include setting event titles, descriptions, dates/times, locations (with Google Maps integration), recurring event options, capacity limits with waitlists, and uploading of event materials.
- QR code attendance tracking: QR code scanning for tracking the event check-ins. Generates a QR code upon the start of the event, and stores the attendance along with a timestamp to provide metrics on how long users attended the events
- Admin Panel: Admin panel with user management features (assigning roles, approving startups, resetting passwords) and an analytics hub to compare participation across faculties and startups, predict attendance trends, and generate custom reports.

## Style Guidelines:

- Primary color: Use a professional and calming purple (#8e44ad) to establish trust and creativity.
- Secondary color: Use a complementary bright yellow (#f1c40f) for backgrounds to ensure readability and energy.
- Accent: Use white (#ffffff) for text
- Responsive design to ensure the app is accessible and functional on all devices, particularly focusing on a mobile-first approach for the QR scanner page.
- Use a consistent and professional icon set (e.g., Material Design Icons) for key actions and navigation.