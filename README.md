# Sangam Dairy

Daily milk and dairy products ordering website.

## Technology
- Frontend: HTML, CSS, JavaScript, Bootstrap 5
- Backend: Java Spring Boot, Spring Data JPA, Spring Security
- Database: MySQL
- Build: Maven

## Project structure
```
sangam-dairy/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/sangamdairy/
│       │   └── SangamDairyApplication.java
│       └── resources/
│           ├── application.properties
│           └── static/
│               ├── index.html
│               ├── css/style.css
│               └── js/app.js
├── database/
│   └── README.md
└── README.md
```

## Development plan
1. Create and verify the Spring Boot application structure.
2. Configure MySQL and create the database schema.
3. Implement customer and admin authentication.
4. Implement categories and product management, including image upload.
5. Implement cart, checkout, order history and repeat-order workflow.
6. Implement the admin dashboard and order management.

## Run locally
Use Java 21 and Maven. Configure the MySQL environment variables described in `backend/src/main/resources/application.properties`, then run:

```bash
cd backend
mvn spring-boot:run
```

The application will be available at http://localhost:8080.
