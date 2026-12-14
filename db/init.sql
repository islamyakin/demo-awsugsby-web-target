-- App role is a normal owner, not a superuser (keeps SQLi away from COPY ... PROGRAM on the host).
CREATE ROLE karcis LOGIN PASSWORD 'karcis123';
CREATE DATABASE karcisurang OWNER karcis;
