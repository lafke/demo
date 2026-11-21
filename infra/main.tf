# DEMO ONLY: insecure on purpose. Do not apply.
provider "aws" {
  region = "us-east-1"
}

resource "aws_s3_bucket" "public_assets" {
  bucket = "lafke-demo-public-assets"
  acl    = "public-read"
}

resource "aws_security_group" "open" {
  name = "lafke-demo-open"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 3306
    to_port     = 3306
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "main" {
  engine              = "mysql"
  instance_class      = "db.t3.micro"
  allocated_storage   = 20
  username            = "admin"
  password            = "password123"
  publicly_accessible = true
  storage_encrypted   = false
  skip_final_snapshot = true
}
