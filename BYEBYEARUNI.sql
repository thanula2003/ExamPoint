-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: exampoint
-- ------------------------------------------------------
-- Server version	9.5.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ '7558deaf-d915-11f0-ae3e-005056c00001:1-1240';

--
-- Table structure for table `admins`
--

DROP TABLE IF EXISTS `admins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admins` (
  `admin_id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`admin_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admins`
--

LOCK TABLES `admins` WRITE;
/*!40000 ALTER TABLE `admins` DISABLE KEYS */;
INSERT INTO `admins` VALUES (1,'admin@email.com','$2b$10$JJmQhrSCFUHZnGKMih895O9ls1pu0kQJXWWBfnI7UJSpBAG8mDLQe','2026-07-03 04:44:48');
/*!40000 ALTER TABLE `admins` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `classes`
--

DROP TABLE IF EXISTS `classes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `classes` (
  `class_id` int NOT NULL AUTO_INCREMENT,
  `teacher_id` int NOT NULL,
  `subject` varchar(100) NOT NULL,
  `grade` varchar(50) NOT NULL,
  `class_name` varchar(150) DEFAULT NULL,
  `fee` decimal(10,2) DEFAULT '0.00',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`class_id`),
  KEY `teacher_id` (`teacher_id`),
  CONSTRAINT `classes_ibfk_1` FOREIGN KEY (`teacher_id`) REFERENCES `teachers` (`teacher_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `classes`
--

LOCK TABLES `classes` WRITE;
/*!40000 ALTER TABLE `classes` DISABLE KEYS */;
INSERT INTO `classes` VALUES (1,2,'Physics','12',NULL,4000.00,'2026-07-04 18:07:08'),(2,3,'Music','Grade 10',NULL,3000.00,'2026-07-05 09:42:20'),(3,3,'Music','Grade 11',NULL,3000.00,'2026-07-05 09:57:28'),(4,5,'Mathematics','Grade 11','Algreba revision',2500.00,'2026-07-15 17:46:18'),(5,3,'Oriental Music','Grade 8',NULL,3500.00,'2026-07-15 18:30:19'),(6,6,'English Literature','Grade 10',NULL,2000.00,'2026-07-16 02:45:31'),(9,8,'Information Technology','Grade 10','OOP introduction',3500.00,'2026-07-19 04:52:45');
/*!40000 ALTER TABLE `classes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `enrollments`
--

DROP TABLE IF EXISTS `enrollments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `enrollments` (
  `enrollment_id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `class_id` int NOT NULL,
  `payment_status` enum('pending','paid','failed') DEFAULT 'pending',
  `payhere_order_id` varchar(100) DEFAULT NULL,
  `enrolled_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`enrollment_id`),
  UNIQUE KEY `unique_enrollment` (`student_id`,`class_id`),
  KEY `class_id` (`class_id`),
  CONSTRAINT `enrollments_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`student_id`) ON DELETE CASCADE,
  CONSTRAINT `enrollments_ibfk_2` FOREIGN KEY (`class_id`) REFERENCES `classes` (`class_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `enrollments`
--

LOCK TABLES `enrollments` WRITE;
/*!40000 ALTER TABLE `enrollments` DISABLE KEYS */;
INSERT INTO `enrollments` VALUES (1,1,3,'paid','EP-1783684354686-3','2026-07-10 11:52:34'),(2,1,2,'paid','EP-1783686419848-2','2026-07-10 12:26:59'),(3,2,2,'paid','EP-1783842439381-2','2026-07-12 07:47:19'),(4,1,1,'paid','EP-1784024736967-1','2026-07-14 10:25:36'),(5,4,3,'paid','EP-1784057296104-3','2026-07-14 19:28:16'),(6,1,4,'paid','EP-1784137614248-4','2026-07-15 17:46:54'),(7,1,5,'paid','EP-1784140251297-5','2026-07-15 18:30:51'),(8,5,6,'paid','EP-1784170299467-6','2026-07-16 02:51:39'),(12,7,6,'paid','EP-1784281333165-6','2026-07-17 09:42:13'),(13,2,9,'paid','EP-1784437348603-9','2026-07-19 05:02:28');
/*!40000 ALTER TABLE `enrollments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exams`
--

DROP TABLE IF EXISTS `exams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exams` (
  `exam_id` int NOT NULL AUTO_INCREMENT,
  `class_id` int NOT NULL,
  `title` varchar(150) NOT NULL,
  `exam_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `status` enum('scheduled','ongoing','completed') DEFAULT 'scheduled',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`exam_id`),
  KEY `class_id` (`class_id`),
  CONSTRAINT `exams_ibfk_1` FOREIGN KEY (`class_id`) REFERENCES `classes` (`class_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exams`
--

LOCK TABLES `exams` WRITE;
/*!40000 ALTER TABLE `exams` DISABLE KEYS */;
INSERT INTO `exams` VALUES (2,2,'Midnight Exam','2026-07-05','23:25:00','23:26:00','scheduled','2026-07-05 17:53:39'),(4,3,'MidNight Exam','2026-07-15','01:36:00','01:38:00','scheduled','2026-07-14 20:04:12'),(5,4,'Algreba basics','2026-07-15','23:30:00','23:31:00','scheduled','2026-07-15 17:50:12'),(6,4,'Algreba 2','2026-07-15','23:40:00','23:41:00','scheduled','2026-07-15 18:09:04'),(7,5,'Thabla Theory','2026-07-16','00:06:00','00:07:00','scheduled','2026-07-15 18:33:21'),(8,6,'English test 1','2026-07-16','08:23:00','08:24:00','scheduled','2026-07-16 02:49:42'),(9,6,'English test 2','2026-07-16','10:47:00','10:48:00','scheduled','2026-07-16 05:14:29'),(15,9,'OOP Test 1','2026-07-19','10:42:00','10:43:00','scheduled','2026-07-19 05:09:01');
/*!40000 ALTER TABLE `exams` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `papers`
--

DROP TABLE IF EXISTS `papers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `papers` (
  `question_id` int NOT NULL AUTO_INCREMENT,
  `exam_id` int NOT NULL,
  `question_text` text NOT NULL,
  `option_a` varchar(255) NOT NULL,
  `option_b` varchar(255) NOT NULL,
  `option_c` varchar(255) NOT NULL,
  `option_d` varchar(255) NOT NULL,
  `correct_option` enum('A','B','C','D') NOT NULL,
  `question_order` int DEFAULT '0',
  PRIMARY KEY (`question_id`),
  KEY `exam_id` (`exam_id`),
  CONSTRAINT `papers_ibfk_1` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`exam_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `papers`
--

LOCK TABLES `papers` WRITE;
/*!40000 ALTER TABLE `papers` DISABLE KEYS */;
INSERT INTO `papers` VALUES (3,4,'dfdfdf','2','3','2','4','B',0),(4,4,'eewfwef','3','4','2','d','A',1),(5,5,'DFSDFSADFDSFDS','W','S','X','R','A',0),(6,5,'DSFDSFDGDFGDFGAF','W','C','F','G','B',1),(7,5,'DSFDFDSBADFBF','R','T','H','TG','C',2),(8,5,'BGVBVCNBC','W','R','TT','RT','D',3),(9,5,'CXVCXVCXBV','F','T','T','B','A',4),(10,6,'dsfdf','A','A','A','A','A',0),(11,6,'DSDSD','W','W','W','W','B',1),(12,6,'SDCSDC','A','A','A','A','C',2),(13,7,'ssac','2','2','2','2','A',0),(14,7,'sadscascac','q','q','q','q','B',1),(15,7,'xsacxacaxc','q','q','q','q','C',2),(16,7,'xcxacxc','d','d','d','d','D',3),(17,8,'cxczxcxvzxvzc','cv','v','xv','xvx','A',0),(18,8,'vcxzvxcvczxvcxvczxvcx','v','xz','v','z','B',1),(19,8,'vcxzvcxbxc cx','cc','zz','zzv','v','C',2),(20,9,'caxcxaczxcz','xc','xz','zz','zxcx','A',0),(21,9,'cxczxcxzcxzc','cx','zxz','zx','zz','B',1),(22,9,'zx c czx C','cz','zx','x','x','C',2),(23,9,'zxzc','xc','X','Xx','xx','D',3),(32,15,'what is encapsulation in oop?','principle of Object-Oriented Programming (OOP) that bundles data (variables/attributes) and the methods (functions) that operate on that data into a single unit called a class','the ability of different objects to respond to the same method call in their own unique way','the concept of hiding complex implementation details while exposing only the essential features of an object','mechanism that allows a new class to acquire the properties and behaviors of an existing class','A',0),(33,15,'SADAS','D','D','D','D','A',1),(34,15,'SADAS','D','D','D','D','A',2);
/*!40000 ALTER TABLE `papers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `students`
--

DROP TABLE IF EXISTS `students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `students` (
  `student_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `registration_number` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`student_id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `registration_number` (`registration_number`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `students`
--

LOCK TABLES `students` WRITE;
/*!40000 ALTER TABLE `students` DISABLE KEYS */;
INSERT INTO `students` VALUES (1,'R.T.M.S.Rajapaksha','thanula2019@gmail.com','0783736983','KUR/IT/2324/F/0014','$2a$10$.PTA8NF0bBwbvIeANhF8/.OWmE8fpaEdILH34OzXiu7hCzOCjXD6m','approved','2026-07-05 18:05:16'),(2,'Uthpala Maserati','maserati@gmail.com','0784578239','1167122026','$2a$10$G4Zk/XQJReYoDSUG/B3LQea/XuULjUBBZYLb/P8hDa9XWunun.gFu','approved','2026-07-12 07:46:35'),(4,'S.D.K.Mahinda','sdk@gmail.com','0784578495','125171452026','$2a$10$L90G29waQKFffbUIwFh7dOC7O.0vFGlp70/SO2vUo4nN5VwleAS.6','approved','2026-07-14 19:21:56'),(5,'Johny Bacardi','johny@gmail.com','078457845','8087162026','$2a$10$gXZZ6ItJsF2XwkIT20LvQOYSFVhw//1srJDMjbe50kn51stmjN7T2','approved','2026-07-16 02:38:34'),(7,'uthpala jayasundara','uthpala@gmail.com','0786543123','2024/ol/10','$2a$10$7NvlUhKFB2Rq0rrgaf4lVOg2qW0KBsjgGvmLL1FcRScOStSm8gw4O','approved','2026-07-17 08:48:06'),(8,'I.S.O.Samantha','samantha@gmail.com','0784587457','10137192026','$2a$10$EaoYP5XERP28lTUKyXJUleQPZkUDq9KtkI9Jl2YZ1F.NgTBoD3M1G','approved','2026-07-19 04:43:27');
/*!40000 ALTER TABLE `students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `submission_answers`
--

DROP TABLE IF EXISTS `submission_answers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `submission_answers` (
  `answer_id` int NOT NULL AUTO_INCREMENT,
  `submission_id` int NOT NULL,
  `question_id` int NOT NULL,
  `selected_option` enum('A','B','C','D') DEFAULT NULL,
  `is_correct` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`answer_id`),
  KEY `submission_id` (`submission_id`),
  KEY `question_id` (`question_id`),
  CONSTRAINT `submission_answers_ibfk_1` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`submission_id`) ON DELETE CASCADE,
  CONSTRAINT `submission_answers_ibfk_2` FOREIGN KEY (`question_id`) REFERENCES `papers` (`question_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `submission_answers`
--

LOCK TABLES `submission_answers` WRITE;
/*!40000 ALTER TABLE `submission_answers` DISABLE KEYS */;
INSERT INTO `submission_answers` VALUES (1,1,10,'A',1),(2,1,11,'C',0),(3,1,12,'C',1),(4,2,13,'A',1),(5,2,14,'C',0),(6,2,15,'B',0),(7,3,17,'A',1),(8,3,18,'B',1),(9,3,19,'C',1),(10,4,20,'A',1),(11,4,21,'C',0),(12,4,22,'C',1),(13,4,23,'A',0),(18,7,32,'A',1),(19,7,33,'B',0),(20,7,34,'A',1);
/*!40000 ALTER TABLE `submission_answers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `submissions`
--

DROP TABLE IF EXISTS `submissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `submissions` (
  `submission_id` int NOT NULL AUTO_INCREMENT,
  `exam_id` int NOT NULL,
  `student_id` int NOT NULL,
  `submitted_at` timestamp NULL DEFAULT NULL,
  `score` int DEFAULT '0',
  `total_questions` int DEFAULT '0',
  `status` enum('in_progress','submitted','auto_submitted') DEFAULT 'in_progress',
  PRIMARY KEY (`submission_id`),
  UNIQUE KEY `unique_submission` (`exam_id`,`student_id`),
  KEY `student_id` (`student_id`),
  CONSTRAINT `submissions_ibfk_1` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`exam_id`) ON DELETE CASCADE,
  CONSTRAINT `submissions_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `students` (`student_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `submissions`
--

LOCK TABLES `submissions` WRITE;
/*!40000 ALTER TABLE `submissions` DISABLE KEYS */;
INSERT INTO `submissions` VALUES (1,6,1,'2026-07-15 18:10:39',2,3,'submitted'),(2,7,1,'2026-07-15 18:37:00',1,4,'auto_submitted'),(3,8,5,'2026-07-16 02:53:24',3,3,'submitted'),(4,9,5,'2026-07-16 05:17:23',2,4,'submitted'),(7,15,2,'2026-07-19 05:12:29',2,3,'submitted');
/*!40000 ALTER TABLE `submissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `teachers`
--

DROP TABLE IF EXISTS `teachers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `teachers` (
  `teacher_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `password` varchar(255) NOT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`teacher_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `teachers`
--

LOCK TABLES `teachers` WRITE;
/*!40000 ALTER TABLE `teachers` DISABLE KEYS */;
INSERT INTO `teachers` VALUES (2,'R.T.M.S.Rajapaksha','thanula2019@gmail.com','0783736983','$2b$10$N416jKrSBc/f3CtN1CMzG.bvQ7fUirMW9unCZ3xXSDQmJW33LIefW','approved','2026-07-03 08:10:13'),(3,'J.B.L.Bandara','jbl@gmail.com','0782647859','$2a$10$Bw9CNZwlrNeA/6Oo2777Ju8ZyuNsrBLNM32EUCZrDsMGIeVsInfZ6','approved','2026-07-05 09:41:11'),(4,'S.D.K.Karunarathne','sdk@gmail.com','0784587485','$2a$10$6Q7tsmsOaa4ByWKZTaS0xOYVcMoW2CKfVzkHxY69GJICcd8A6QkEe','approved','2026-07-15 17:33:24'),(5,'A.P.I.Bandara','api@gmail.com','0784587443','$2a$10$T/ZQ1lgF3mqPHyaVLxJ1V.ezDaZFpC.TJUlcavM6giiwfAqsqKZP6','approved','2026-07-15 17:45:09'),(6,'Devindi Athukorala','devindi@gmail.com','0784587485','$2a$10$OD2ESuln1W.hfyxA1b72C.dAaJIsGt/mHUpxVRdtnrkEqZ11/7G.a','approved','2026-07-16 02:33:29'),(8,'Aruni Uthpala','aruni0@gmail.com','0745874529','$2a$10$fyG.9RiNXZZzJxPBALMaqesVpmADRTFJGBz6iDBmL2iWZpGB9/unu','approved','2026-07-16 05:36:37'),(9,'K.T.Upali','upali@gmail.com','0784578451','$2a$10$.DiSvL22z/drmwgwd/5Lk.PSiSgoTYOOkwYDzUL7eGavmdtVkuB5.','approved','2026-07-19 04:45:18');
/*!40000 ALTER TABLE `teachers` ENABLE KEYS */;
UNLOCK TABLES;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-07-22 10:00:49
