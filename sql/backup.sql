-- MySQL dump 10.13  Distrib 26.10.0, for macos26.6 (arm64)
--
-- Host: localhost    Database: airport_db
-- ------------------------------------------------------
-- Server version	26.10.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `airport_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `airport_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `airport_db`;

--
-- Table structure for table `airline`
--

DROP TABLE IF EXISTS `airline`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `airline` (
  `name` varchar(50) NOT NULL,
  PRIMARY KEY (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `airline`
--

LOCK TABLES `airline` WRITE;
/*!40000 ALTER TABLE `airline` DISABLE KEYS */;
INSERT INTO `airline` VALUES ('Emirates'),('Jet Blue');
/*!40000 ALTER TABLE `airline` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `airline_staff`
--

DROP TABLE IF EXISTS `airline_staff`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `airline_staff` (
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `dob` date NOT NULL,
  `email` varchar(100) NOT NULL,
  `airline_name` varchar(50) NOT NULL,
  PRIMARY KEY (`username`),
  KEY `airline_name` (`airline_name`),
  CONSTRAINT `airline_staff_ibfk_1` FOREIGN KEY (`airline_name`) REFERENCES `airline` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `airline_staff`
--

LOCK TABLES `airline_staff` WRITE;
/*!40000 ALTER TABLE `airline_staff` DISABLE KEYS */;
INSERT INTO `airline_staff` VALUES ('dkim','3b615550a12aafc90faeedf650fa03c9','David','Kim','1992-07-08','david.kim@example.com','Jet Blue'),('mlopez','de9bf5643eabf80f4a56fda3bbb84483','Maria','Lopez','1985-03-14','maria.lopez@example.com','Jet Blue');
/*!40000 ALTER TABLE `airline_staff` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `airplane`
--

DROP TABLE IF EXISTS `airplane`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `airplane` (
  `airline_name` varchar(50) NOT NULL,
  `airplane_id` int NOT NULL,
  `num_seats` int NOT NULL,
  `manufacturer` varchar(50) NOT NULL,
  `age` int NOT NULL,
  PRIMARY KEY (`airline_name`,`airplane_id`),
  CONSTRAINT `airplane_ibfk_1` FOREIGN KEY (`airline_name`) REFERENCES `airline` (`name`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `airplane`
--

LOCK TABLES `airplane` WRITE;
/*!40000 ALTER TABLE `airplane` DISABLE KEYS */;
INSERT INTO `airplane` VALUES ('Emirates',1,517,'Airbus',10),('Jet Blue',1,162,'Airbus',12),('Jet Blue',2,200,'Boeing',3),('Jet Blue',3,100,'Boeing',15);
/*!40000 ALTER TABLE `airplane` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `airport`
--

DROP TABLE IF EXISTS `airport`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `airport` (
  `name` varchar(50) NOT NULL,
  `city` varchar(50) NOT NULL,
  `country` varchar(50) NOT NULL,
  `airport_type` varchar(15) NOT NULL,
  PRIMARY KEY (`name`),
  CONSTRAINT `airport_chk_1` CHECK ((`airport_type` in (_utf8mb4'domestic',_utf8mb4'international',_utf8mb4'both')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `airport`
--

LOCK TABLES `airport` WRITE;
/*!40000 ALTER TABLE `airport` DISABLE KEYS */;
INSERT INTO `airport` VALUES ('BOS','Boston','USA','both'),('JFK','New York City','USA','both'),('LAX','Los Angeles','USA','both'),('LGA','New York City','USA','domestic'),('MXP','Milan','Italy','both'),('PVG','Shanghai','China','both');
/*!40000 ALTER TABLE `airport` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer`
--

DROP TABLE IF EXISTS `customer`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customer` (
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(100) NOT NULL,
  `building_num` varchar(10) NOT NULL,
  `street` varchar(100) NOT NULL,
  `city` varchar(50) NOT NULL,
  `state` varchar(50) NOT NULL,
  `phone_num` varchar(20) NOT NULL,
  `passport_num` varchar(20) NOT NULL,
  `passport_exp` date NOT NULL,
  `passport_country` varchar(50) NOT NULL,
  `dob` date NOT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer`
--

LOCK TABLES `customer` WRITE;
/*!40000 ALTER TABLE `customer` DISABLE KEYS */;
INSERT INTO `customer` VALUES ('alice.chen@example.com','7abdccbea8473767e91378e37850d296','Alice Chen','370','Jay St','Brooklyn','NY','718-555-0101','P12345678','2031-05-20','USA','1998-04-12'),('bob.martinez@example.com','2acba7f51acfd4fd5102ad090fc612ee','Bob Martinez','45','Park Ave','New York','NY','212-555-0144','P23456789','2029-11-02','USA','1990-08-23'),('priya.patel@example.com','48467d2cc726e8847fbc51f5b0bdc1d1','Priya Patel','12','Beacon St','Boston','MA','617-555-0199','P34567890','2032-09-09','USA','2001-01-30'),('wei.zhang@example.com','ab5fdb10433f4b54d255cc6fce12efb5','Wei Zhang','88','Christopher Columbus Dr','Jersey City','NJ','201-555-0177','E87654321','2030-02-14','China','1995-12-01');
/*!40000 ALTER TABLE `customer` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flight`
--

DROP TABLE IF EXISTS `flight`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flight` (
  `airline_name` varchar(50) NOT NULL,
  `flight_num` varchar(10) NOT NULL,
  `departure_datetime` datetime NOT NULL,
  `departure_airport` varchar(50) NOT NULL,
  `arrival_airport` varchar(50) NOT NULL,
  `arrival_datetime` datetime NOT NULL,
  `base_price` decimal(10,2) NOT NULL,
  `airplane_id` int NOT NULL,
  `status` varchar(10) NOT NULL DEFAULT 'on-time',
  PRIMARY KEY (`airline_name`,`flight_num`,`departure_datetime`),
  KEY `departure_airport` (`departure_airport`),
  KEY `arrival_airport` (`arrival_airport`),
  KEY `airline_name` (`airline_name`,`airplane_id`),
  CONSTRAINT `flight_ibfk_1` FOREIGN KEY (`airline_name`) REFERENCES `airline` (`name`) ON DELETE CASCADE,
  CONSTRAINT `flight_ibfk_2` FOREIGN KEY (`departure_airport`) REFERENCES `airport` (`name`),
  CONSTRAINT `flight_ibfk_3` FOREIGN KEY (`arrival_airport`) REFERENCES `airport` (`name`),
  CONSTRAINT `flight_ibfk_4` FOREIGN KEY (`airline_name`, `airplane_id`) REFERENCES `airplane` (`airline_name`, `airplane_id`),
  CONSTRAINT `flight_chk_1` CHECK ((`departure_airport` <> `arrival_airport`)),
  CONSTRAINT `flight_chk_2` CHECK ((`arrival_datetime` > `departure_datetime`)),
  CONSTRAINT `flight_chk_3` CHECK ((`base_price` >= 0)),
  CONSTRAINT `flight_chk_4` CHECK ((`status` in (_utf8mb4'on-time',_utf8mb4'delayed',_utf8mb4'canceled')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flight`
--

LOCK TABLES `flight` WRITE;
/*!40000 ALTER TABLE `flight` DISABLE KEYS */;
INSERT INTO `flight` VALUES ('Emirates','206','2026-12-10 22:30:00','JFK','MXP','2026-12-11 12:50:00',650.00,1,'on-time'),('Jet Blue','101','2026-10-03 13:00:00','JFK','PVG','2026-10-04 17:30:00',899.00,2,'on-time'),('Jet Blue','101','2026-12-15 13:00:00','JFK','PVG','2026-12-16 17:30:00',899.00,2,'on-time'),('Jet Blue','102','2026-12-22 15:00:00','PVG','JFK','2026-12-22 17:45:00',949.00,2,'delayed'),('Jet Blue','201','2026-09-10 08:00:00','JFK','BOS','2026-09-10 09:15:00',119.00,3,'on-time'),('Jet Blue','201','2027-01-10 08:00:00','JFK','BOS','2027-01-10 09:15:00',119.00,3,'on-time'),('Jet Blue','202','2026-09-14 18:00:00','BOS','JFK','2026-09-14 19:20:00',119.00,3,'delayed'),('Jet Blue','202','2027-01-12 18:00:00','BOS','JFK','2027-01-12 19:20:00',119.00,3,'canceled'),('Jet Blue','301','2026-10-20 07:00:00','JFK','LAX','2026-10-20 10:25:00',279.00,1,'delayed'),('Jet Blue','301','2026-12-01 07:00:00','JFK','LAX','2026-12-01 10:25:00',279.00,1,'on-time'),('Jet Blue','302','2026-12-05 22:00:00','LAX','JFK','2026-12-06 06:30:00',299.00,1,'delayed'),('Jet Blue','501','2026-12-18 09:00:00','LGA','BOS','2026-12-18 10:10:00',109.00,3,'on-time');
/*!40000 ALTER TABLE `flight` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rates`
--

DROP TABLE IF EXISTS `rates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rates` (
  `customer_email` varchar(100) NOT NULL,
  `airline_name` varchar(50) NOT NULL,
  `flight_num` varchar(10) NOT NULL,
  `departure_datetime` datetime NOT NULL,
  `rating` int NOT NULL,
  `comment` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`customer_email`,`airline_name`,`flight_num`,`departure_datetime`),
  KEY `airline_name` (`airline_name`,`flight_num`,`departure_datetime`),
  CONSTRAINT `rates_ibfk_1` FOREIGN KEY (`customer_email`) REFERENCES `customer` (`email`),
  CONSTRAINT `rates_ibfk_2` FOREIGN KEY (`airline_name`, `flight_num`, `departure_datetime`) REFERENCES `flight` (`airline_name`, `flight_num`, `departure_datetime`),
  CONSTRAINT `rates_chk_1` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rates`
--

LOCK TABLES `rates` WRITE;
/*!40000 ALTER TABLE `rates` DISABLE KEYS */;
INSERT INTO `rates` VALUES ('alice.chen@example.com','Jet Blue','201','2026-09-10 08:00:00',5,'Smooth flight and friendly crew.'),('alice.chen@example.com','Jet Blue','202','2026-09-14 18:00:00',3,'Delayed about an hour, otherwise fine.'),('bob.martinez@example.com','Jet Blue','201','2026-09-10 08:00:00',4,'On time, but the cabin was cold.'),('wei.zhang@example.com','Jet Blue','101','2026-10-03 13:00:00',4,'Long flight but comfortable seats.');
/*!40000 ALTER TABLE `rates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `staff_phone`
--

DROP TABLE IF EXISTS `staff_phone`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `staff_phone` (
  `username` varchar(50) NOT NULL,
  `phone_num` varchar(20) NOT NULL,
  PRIMARY KEY (`username`,`phone_num`),
  CONSTRAINT `staff_phone_ibfk_1` FOREIGN KEY (`username`) REFERENCES `airline_staff` (`username`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `staff_phone`
--

LOCK TABLES `staff_phone` WRITE;
/*!40000 ALTER TABLE `staff_phone` DISABLE KEYS */;
INSERT INTO `staff_phone` VALUES ('dkim','646-555-0120'),('mlopez','718-555-0110'),('mlopez','917-555-0111');
/*!40000 ALTER TABLE `staff_phone` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ticket`
--

DROP TABLE IF EXISTS `ticket`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ticket` (
  `ticket_id` int NOT NULL AUTO_INCREMENT,
  `airline_name` varchar(50) NOT NULL,
  `flight_num` varchar(10) NOT NULL,
  `departure_datetime` datetime NOT NULL,
  `customer_email` varchar(100) DEFAULT NULL,
  `sold_price` decimal(10,2) DEFAULT NULL,
  `card_type` varchar(10) DEFAULT NULL,
  `card_number` varchar(19) DEFAULT NULL,
  `name_on_card` varchar(100) DEFAULT NULL,
  `card_expiration` date DEFAULT NULL,
  `purchase_datetime` datetime DEFAULT NULL,
  `canceled_datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`ticket_id`),
  KEY `airline_name` (`airline_name`,`flight_num`,`departure_datetime`),
  KEY `customer_email` (`customer_email`),
  CONSTRAINT `ticket_ibfk_1` FOREIGN KEY (`airline_name`, `flight_num`, `departure_datetime`) REFERENCES `flight` (`airline_name`, `flight_num`, `departure_datetime`),
  CONSTRAINT `ticket_ibfk_2` FOREIGN KEY (`customer_email`) REFERENCES `customer` (`email`),
  CONSTRAINT `chk_card_type` CHECK ((`card_type` in (_utf8mb4'credit',_utf8mb4'debit'))),
  CONSTRAINT `ticket_chk_1` CHECK ((`sold_price` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ticket`
--

LOCK TABLES `ticket` WRITE;
/*!40000 ALTER TABLE `ticket` DISABLE KEYS */;
INSERT INTO `ticket` VALUES (1,'Jet Blue','201','2026-09-10 08:00:00','alice.chen@example.com',119.00,'credit','4111111111111111','Alice Chen','2028-07-31','2026-08-20 14:22:00',NULL),(2,'Jet Blue','201','2026-09-10 08:00:00','bob.martinez@example.com',119.00,'debit','4000056655665556','Bob Martinez','2027-03-31','2026-08-25 09:10:00',NULL),(3,'Jet Blue','202','2026-09-14 18:00:00','alice.chen@example.com',119.00,'credit','4111111111111111','Alice Chen','2028-07-31','2026-08-20 14:25:00',NULL),(4,'Jet Blue','101','2026-10-03 13:00:00','wei.zhang@example.com',899.00,'credit','5555555555554444','Wei Zhang','2029-01-31','2026-09-01 20:05:00',NULL),(5,'Jet Blue','301','2026-10-20 07:00:00','priya.patel@example.com',279.00,'debit','5200828282828210','Priya Patel','2028-11-30','2026-10-01 11:45:00',NULL),(6,'Jet Blue','101','2026-12-15 13:00:00','wei.zhang@example.com',899.00,'credit','5555555555554444','Wei Zhang','2029-01-31','2026-10-28 21:30:00',NULL),(7,'Jet Blue','102','2026-12-22 15:00:00','wei.zhang@example.com',949.00,'credit','5555555555554444','Wei Zhang','2029-01-31','2026-10-28 21:32:00',NULL),(8,'Jet Blue','101','2026-12-15 13:00:00','alice.chen@example.com',899.00,'credit','4111111111111111','Alice Chen','2028-07-31','2026-11-02 10:15:00',NULL),(9,'Jet Blue','301','2026-12-01 07:00:00','bob.martinez@example.com',279.00,'debit','4000056655665556','Bob Martinez','2027-03-31','2026-11-05 16:40:00',NULL),(10,'Jet Blue','302','2026-12-05 22:00:00','bob.martinez@example.com',299.00,'debit','4000056655665556','Bob Martinez','2027-03-31','2026-11-05 16:42:00',NULL),(11,'Jet Blue','201','2027-01-10 08:00:00','priya.patel@example.com',119.00,'debit','5200828282828210','Priya Patel','2028-11-30','2026-11-06 08:05:00',NULL),(12,'Emirates','206','2026-12-10 22:30:00','wei.zhang@example.com',850.00,'debit','5200828282828210','Wei Zhang','2028-11-30','2026-11-06 08:05:00',NULL);
/*!40000 ALTER TABLE `ticket` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-01 18:43:41
