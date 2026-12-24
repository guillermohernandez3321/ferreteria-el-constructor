CREATE DATABASE  IF NOT EXISTS `gestion_ferreteria` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `gestion_ferreteria`;
-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: gestion_ferreteria
-- ------------------------------------------------------
-- Server version	8.0.46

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

--
-- Table structure for table `cliente`
--

DROP TABLE IF EXISTS `cliente`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cliente` (
  `id_cliente` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `nit` varchar(45) DEFAULT NULL,
  `telefono` varchar(45) DEFAULT NULL,
  `direccion` varchar(45) DEFAULT NULL,
  `correo` varchar(45) DEFAULT NULL,
  PRIMARY KEY (`id_cliente`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cliente`
--

LOCK TABLES `cliente` WRITE;
/*!40000 ALTER TABLE `cliente` DISABLE KEYS */;
INSERT INTO `cliente` VALUES (1,'Consumidor Final','CF',NULL,NULL,NULL),(2,'Guillermo Hernandez','3092674123','36523207','Ciudad Guatemala','guillermohernandez@gmail.com'),(3,'Angelica Hernandez','45101010','1236659','Guatemala','angelicapere@gmail.com'),(4,'Migue Lopez','457836','52475963','Ciudad Guatemala','Miguel223@gmail.com'),(5,'Delmy Hernandez','2265592','47141526','Ciudad Guatemala','Delmyhern2021@gmail.com');
/*!40000 ALTER TABLE `cliente` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `compra`
--

DROP TABLE IF EXISTS `compra`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `compra` (
  `id_compra` int NOT NULL AUTO_INCREMENT,
  `id_proveedor` int NOT NULL,
  `id_usuario` int NOT NULL,
  `fecha` datetime NOT NULL,
  `total` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id_compra`),
  KEY `fk_compras_proveedores_idx` (`id_proveedor`),
  KEY `fk_compras_usuarios_idx` (`id_usuario`),
  CONSTRAINT `fk_compras_proveedores` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedor` (`id_proveedor`),
  CONSTRAINT `fk_compras_usuarios` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `compra`
--

LOCK TABLES `compra` WRITE;
/*!40000 ALTER TABLE `compra` DISABLE KEYS */;
INSERT INTO `compra` VALUES (1,2,28,'2026-10-18 18:52:01',250.00),(2,2,28,'2026-10-18 18:52:50',2155.00),(3,1,28,'2026-10-18 18:53:37',1590.00),(4,2,28,'2026-10-18 19:01:01',12.50),(5,2,28,'2026-10-24 09:22:34',1606.80),(6,2,29,'2026-10-24 09:43:25',787.50),(7,1,28,'2026-10-26 21:47:59',78.00),(8,1,35,'2026-10-29 22:38:54',720.00),(9,1,35,'2026-10-29 22:39:45',780.00);
/*!40000 ALTER TABLE `compra` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `detalle_compra`
--

DROP TABLE IF EXISTS `detalle_compra`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `detalle_compra` (
  `id_detalle` int NOT NULL AUTO_INCREMENT,
  `id_compra` int NOT NULL,
  `id_producto` int NOT NULL,
  `cantidad` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id_detalle`),
  KEY `fk_detalle_compra_compras_idx` (`id_compra`),
  KEY `fk_detalle_compra_producto_idx` (`id_producto`),
  CONSTRAINT `fk_detalle_compra_compras` FOREIGN KEY (`id_compra`) REFERENCES `compra` (`id_compra`),
  CONSTRAINT `fk_detalle_compra_producto` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detalle_compra`
--

LOCK TABLES `detalle_compra` WRITE;
/*!40000 ALTER TABLE `detalle_compra` DISABLE KEYS */;
INSERT INTO `detalle_compra` VALUES (1,1,2,200.00,250.00),(2,2,21,200.00,1780.00),(3,2,2,300.00,375.00),(4,3,20,300.00,1590.00),(5,4,2,10.00,12.50),(6,5,17,20.00,1500.00),(7,5,21,12.00,106.80),(8,6,21,20.00,178.00),(9,6,20,115.00,609.50),(10,7,24,1.00,78.00),(11,8,28,100.00,600.00),(12,8,25,10.00,120.00),(13,9,24,10.00,780.00);
/*!40000 ALTER TABLE `detalle_compra` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `detalle_venta`
--

DROP TABLE IF EXISTS `detalle_venta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `detalle_venta` (
  `id_detalle` int NOT NULL AUTO_INCREMENT,
  `id_venta` int NOT NULL,
  `id_producto` int NOT NULL,
  `cantidad` int NOT NULL,
  `precio_unitario` decimal(10,2) NOT NULL,
  `sutotal` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id_detalle`),
  KEY `fk_detalle_venta_venta_idx` (`id_venta`),
  KEY `fk_detalle_venta_producto_idx` (`id_producto`),
  CONSTRAINT `fk_detalle_venta_producto` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`),
  CONSTRAINT `fk_detalle_venta_venta` FOREIGN KEY (`id_venta`) REFERENCES `venta` (`id_venta`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detalle_venta`
--

LOCK TABLES `detalle_venta` WRITE;
/*!40000 ALTER TABLE `detalle_venta` DISABLE KEYS */;
INSERT INTO `detalle_venta` VALUES (1,1,2,1,3.50,3.50),(2,2,3,10,12.00,120.00),(3,2,1,5,25.00,125.00),(4,3,17,1,80.00,80.00),(5,4,21,1,12.00,12.00),(6,4,3,12,12.00,144.00),(7,4,23,1,6.00,6.00),(8,4,19,1,18.00,18.00),(9,5,1,100,25.00,2500.00),(10,6,20,20,8.50,170.00),(11,7,20,10,8.50,85.00),(12,7,2,30,3.50,105.00),(13,8,17,1,80.00,80.00),(14,8,2,20,3.50,70.00),(15,8,19,2,18.00,36.00),(16,8,23,5,6.00,30.00),(17,9,27,1,18.00,18.00),(18,9,2,100,3.50,350.00),(19,9,21,200,12.00,2400.00);
/*!40000 ALTER TABLE `detalle_venta` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movimientos_invetario`
--

DROP TABLE IF EXISTS `movimientos_invetario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movimientos_invetario` (
  `id_movimiento` int NOT NULL AUTO_INCREMENT,
  `id_producto` int NOT NULL,
  `tipo_movimiento` varchar(45) NOT NULL,
  `cantidad` int NOT NULL,
  `fecha` datetime NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_movimiento`),
  KEY `fk_movimiento_producto_idx` (`id_producto`),
  CONSTRAINT `fk_movimiento_producto` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movimientos_invetario`
--

LOCK TABLES `movimientos_invetario` WRITE;
/*!40000 ALTER TABLE `movimientos_invetario` DISABLE KEYS */;
INSERT INTO `movimientos_invetario` VALUES (1,2,'Salida',1,'2026-10-19 06:10:09','Venta N° 1'),(2,2,'Entrada',1,'2026-10-19 07:01:51','Anulación de la venta N° 1'),(3,3,'Salida',10,'2026-10-19 16:35:47','Venta N° 2'),(4,1,'Salida',5,'2026-10-19 16:35:47','Venta N° 2'),(5,3,'Entrada',10,'2026-10-19 16:37:06','Anulación de la venta N° 2'),(6,1,'Entrada',5,'2026-10-19 16:37:06','Anulación de la venta N° 2'),(7,17,'Salida',1,'2026-10-19 16:38:26','Venta N° 3'),(8,21,'Salida',1,'2026-10-24 07:04:47','Venta N° 4'),(9,3,'Salida',12,'2026-10-24 07:04:47','Venta N° 4'),(10,23,'Salida',1,'2026-10-24 07:04:47','Venta N° 4'),(11,19,'Salida',1,'2026-10-24 07:04:47','Venta N° 4'),(12,1,'Salida',100,'2026-10-24 09:26:09','Venta N° 5'),(13,17,'Entrada',1,'2026-10-24 09:27:48','Anulación de la venta N° 3'),(14,20,'Salida',20,'2026-10-24 09:36:43','Venta N° 6'),(15,20,'Salida',10,'2026-10-27 20:09:12','Venta N° 7'),(16,2,'Salida',30,'2026-10-27 20:09:12','Venta N° 7'),(17,17,'Salida',1,'2026-10-27 21:55:48','Venta N° 8'),(18,2,'Salida',20,'2026-10-27 21:55:48','Venta N° 8'),(19,19,'Salida',2,'2026-10-27 21:55:48','Venta N° 8'),(20,23,'Salida',5,'2026-10-27 21:55:48','Venta N° 8'),(21,27,'Salida',1,'2026-10-29 22:43:19','Venta N° 9'),(22,2,'Salida',100,'2026-10-29 22:43:19','Venta N° 9'),(23,21,'Salida',200,'2026-10-29 22:43:19','Venta N° 9');
/*!40000 ALTER TABLE `movimientos_invetario` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `producto`
--

DROP TABLE IF EXISTS `producto`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `producto` (
  `id_producto` int NOT NULL AUTO_INCREMENT,
  `codigo` varchar(45) NOT NULL,
  `nombre` varchar(45) NOT NULL,
  `descripcion` varchar(45) DEFAULT NULL,
  `precio_venta` decimal(10,2) NOT NULL,
  `precio_compra` decimal(10,2) NOT NULL,
  `stock` int NOT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'Activo',
  `stock_minimo` int NOT NULL DEFAULT '5',
  PRIMARY KEY (`id_producto`),
  UNIQUE KEY `uq_producto_codigo` (`codigo`)
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `producto`
--

LOCK TABLES `producto` WRITE;
/*!40000 ALTER TABLE `producto` DISABLE KEYS */;
INSERT INTO `producto` VALUES (1,'001','martillo','martillo de prueba',25.00,15.00,0,'Activo',5),(2,'002','Tornillos','Tornillos prueba',3.50,1.25,2360,'Activo',5),(3,'003','Clavos','Clavos de prueba',12.00,1.00,788,'Activo',5),(17,'004','martillo peque','martillo_peque prueba',80.00,75.00,39,'Activo',5),(18,'005','Destornillador','Destornillador prueba',6.00,3.60,200,'Activo',5),(19,'006','Sierra','Sierra Prueba',18.00,12.60,107,'Activo',5),(20,'007','Alicate','Alicate prueba',8.50,5.30,385,'Activo',100),(21,'008','llaves','llaves prueba',12.00,8.90,111,'Activo',150),(23,'009','Cintametrica','Cintametrica_prueba',6.00,3.50,96,'Activo',102),(24,'010','Sierra Electrica','compra de Sierra Electrica',100.00,78.00,11,'Activo',100),(25,'011','martillo mediano','inventario nuevo',55.00,12.00,11,'Activo',10),(27,'012','sierra pequeña','compras producto sierra pequeña',18.00,12.00,14,'Activo',10),(28,'013','llaves pequeñas','compras de producto nuevo',8.00,6.00,150,'Activo',10);
/*!40000 ALTER TABLE `producto` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proveedor`
--

DROP TABLE IF EXISTS `proveedor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `proveedor` (
  `id_proveedor` int NOT NULL AUTO_INCREMENT,
  `Nombre` varchar(100) NOT NULL,
  `Nit` varchar(45) DEFAULT NULL,
  `Telefono` varchar(45) DEFAULT NULL,
  `Direccion` varchar(45) DEFAULT NULL,
  `Correo` varchar(45) DEFAULT NULL,
  `estado` varchar(10) NOT NULL DEFAULT 'Activo',
  PRIMARY KEY (`id_proveedor`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proveedor`
--

LOCK TABLES `proveedor` WRITE;
/*!40000 ALTER TABLE `proveedor` DISABLE KEYS */;
INSERT INTO `proveedor` VALUES (1,'Distribuidora El Martillo','1234567-8','5555-1111','Zona 1, Guatemala','ventas@martillo.com','Activo'),(2,'Aceros y Tornillos S.A.','8765432-1','5555-2222','Zona 12, Guatemala','info@aceros.com','Activo'),(3,'Ferreteria MZ','55415203','4120620','Ciudad Guatemala','MZFerrete@gmail.com','Inactivo');
/*!40000 ALTER TABLE `proveedor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `usuario` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `rol` varchar(45) NOT NULL,
  `estado` varchar(45) NOT NULL,
  PRIMARY KEY (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (28,'Administrador','admin','$2y$10$.Ryd/nW2sA3r4a.4gQF.lOY8znU2FajIDtGWYuM0QCVu1CRNgtE3q','Administrador','Activo'),(29,'Usuario Tecnico','tecnico','$2y$10$U5LvIMIQiagzfKGNmsrha.cMxPHXPxSer99NS8i4DgefyavuhuXqi','Tecnico','Activo'),(30,'Mishel Hernandez','operativo','$2y$10$Tui2IyQS/P6ky52vRWoK3Oq38Yw3Ea2l7HfJsburIzU3e65Gesbca','Operativo','Activo'),(31,'Edwar Guillermo Hernandez Perez','edhernande02','$2y$10$.Sf52pI.ArTUE/pVAwh2n.DlDsBFEwuOuMEVBXTeE0QTiFX66VIk6','Administrador','Activo'),(32,'Mishel Hernandez','Mishel.Perez','$2y$10$w.AF6LoOLvzZxBk3MD.BZO.7iluiGwJooDxqKJGHFzIykRWYZT9Ya','Operativo','Activo'),(33,'damaris Perez','dam.perez','$2y$10$DqWJMsd3ubtIvhNuilk.mO74gp5TFU3thswLx9aYKs2j/r5jqsMWi','Operativo','Inactivo'),(34,'Guillermo Perez','GuillePerez','$2y$10$ugYIE0BruKK8G4WC0WR27eSc1KR9yG4jB8qqf0Iy.x8xUZwjY9O7C','Operativo','Activo'),(35,'Ander Perez','AnderPerez','$2y$10$p3R9VqYLMmyLXKdrsqpmLe9Ck2v7iJnEEXDAmiIdG/B176GkdoN8.','Tecnico','Activo');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `venta`
--

DROP TABLE IF EXISTS `venta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `venta` (
  `id_venta` int NOT NULL AUTO_INCREMENT,
  `id_cliente` int NOT NULL,
  `usuario` int NOT NULL,
  `fecha` datetime NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `estado` varchar(10) NOT NULL DEFAULT 'Activa',
  PRIMARY KEY (`id_venta`),
  KEY `fk_ventas_cliente_idx` (`id_cliente`),
  KEY `fk_ventas_usuario_idx` (`usuario`),
  CONSTRAINT `fk_ventas_cliente` FOREIGN KEY (`id_cliente`) REFERENCES `cliente` (`id_cliente`),
  CONSTRAINT `fk_ventas_usuario` FOREIGN KEY (`usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `venta`
--

LOCK TABLES `venta` WRITE;
/*!40000 ALTER TABLE `venta` DISABLE KEYS */;
INSERT INTO `venta` VALUES (1,1,28,'2026-10-19 06:10:09',3.50,'Anulada'),(2,1,28,'2026-10-19 16:35:47',245.00,'Anulada'),(3,1,30,'2026-10-19 16:38:26',80.00,'Anulada'),(4,1,28,'2026-10-24 07:04:46',180.00,'Activa'),(5,1,28,'2026-10-24 09:26:09',2500.00,'Activa'),(6,1,32,'2026-10-24 09:36:43',170.00,'Activa'),(7,2,28,'2026-10-27 20:09:12',190.00,'Activa'),(8,3,34,'2026-10-27 21:55:48',216.00,'Activa'),(9,3,32,'2026-10-29 22:43:18',2768.00,'Activa');
/*!40000 ALTER TABLE `venta` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-10-29 23:05:07
