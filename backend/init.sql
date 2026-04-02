USE mysql_data;  

CREATE TABLE IF NOT EXISTS datasets (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(200),
  columns    JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dataset_rows (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  dataset_id INT,
  data       JSON,
  FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
);
