@echo off
title Inventory Management - Backend Terminal (Java 25)
echo ============================================================
echo  Setting isolated modern JDK for Inventory Project ONLY
echo  System default Java 8 (for IREPS) remains completely safe
echo ============================================================

set "JAVA_HOME=C:\Users\mecha\AppData\Local\Programs\Eclipse Adoptium\jdk-25.0.4.101-hotspot"
set "PATH=%JAVA_HOME%\bin;%PATH%"

echo Active Java in this session:
java -version
echo.
echo Active Maven in this session:
mvn -version
echo ============================================================
echo You can now build and run Spring Boot here safely.
echo ============================================================
cmd /k