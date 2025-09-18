**schema information:**



admin: id, name, email password

user: id, name, email, password, role

mentor: id, name, email, password, expertise, profile description

registration: id, userid (FK -> user.id), classid (FK -> class.id)

class: id, title, category, date, time, max students, description, mentorid (FK -> mentor.id - will be of the mentor who is creating the class)



**Table Relationships:**
- registration.userid → user.id (Many registrations can belong to one user)
- registration.classid → class.id (Many registrations can belong to one class)
- class.mentorid → mentor.id (Many classes can belong to one mentor)

FK: foreign key

