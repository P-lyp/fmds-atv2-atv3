-- Schema do banco de dados Oficina CarFix
-- FACET-SNP-310 - Trabalho Final (2026.2)

CREATE DATABASE IF NOT EXISTS oficina_carfix
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE oficina_carfix;

DROP TABLE IF EXISTS veiculos;
DROP TABLE IF EXISTS tipos_servico;
DROP TABLE IF EXISTS usuarios;

-- Tabela de usuários para autenticação JWT
CREATE TABLE usuarios (
  id INT NOT NULL AUTO_INCREMENT,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Entidade secundária: tipos_servico
CREATE TABLE tipos_servico (
  id INT NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  descricao VARCHAR(255) DEFAULT '',
  valor_base DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Entidade principal: veiculos (12 campos além do id, incluindo chave estrangeira)
CREATE TABLE veiculos (
  id INT NOT NULL AUTO_INCREMENT,
  modelo VARCHAR(120) NOT NULL,
  placa VARCHAR(10) NOT NULL,
  proprietario_nome VARCHAR(120) NOT NULL,
  ano INT NOT NULL,
  quilometragem INT NOT NULL DEFAULT 0,
  valor_servico DECIMAL(10, 2) NOT NULL,
  data_entrada DATE NOT NULL,
  tipo_servico_id INT NOT NULL,
  concluido TINYINT(1) NOT NULL DEFAULT 0,
  cep VARCHAR(10) DEFAULT '',
  cidade VARCHAR(100) DEFAULT '',
  uf CHAR(2) DEFAULT '',
  PRIMARY KEY (id),
  CONSTRAINT fk_veiculos_tipo_servico
    FOREIGN KEY (tipo_servico_id)
    REFERENCES tipos_servico(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Usuário de teste padrão (e-mail: admin@carfix.com / senha: 123456)
INSERT INTO usuarios (nome, email, senha) VALUES
  ('Administrador CarFix', 'admin@carfix.com', '$2a$10$5byXg2XxjLVmOiutzmwy8.zLcs1zFEVn0jqbCaGbdE63qlQHp5oh2');

-- Dados iniciais da entidade secundária (tipos_servico)
INSERT INTO tipos_servico (id, nome, descricao, valor_base, ativo) VALUES
  (1, 'Revisão Geral', 'Inspeção completa de itens de segurança, fluidos e filtros.', 1200.00, 1),
  (2, 'Troca de Óleo', 'Substituição de óleo do motor e filtro de óleo.', 350.00, 1),
  (3, 'Freios e Suspensão', 'Troca de pastilhas, discos, amortecedores e buchas.', 1800.00, 1),
  (4, 'Motor e Câmbio', 'Diagnóstico e reparo mecânico de motor e transmissão.', 3500.00, 1),
  (5, 'Elétrica', 'Injeção eletrônica, bateria, alternador e iluminação.', 750.00, 1),
  (6, 'Alinhamento e Balanceamento', 'Geometria de direção e balanceamento das quatro rodas.', 220.00, 1);

-- Dados iniciais da entidade principal (veiculos)
INSERT INTO veiculos (modelo, placa, proprietario_nome, ano, quilometragem, valor_servico, data_entrada, tipo_servico_id, concluido, cep, cidade, uf) VALUES
  ('Toyota Corolla 2.0 XEi', 'BRA2E19', 'Marcos Vinicius Souza', 2022, 38500, 1250.00, '2026-10-01', 1, 1, '78550-000', 'Sinop', 'MT'),
  ('Honda Civic Touring 1.5 Turbo', 'RNI4H88', 'Juliana Mendes Rocha', 2020, 52000, 2480.00, '2026-10-04', 3, 0, '78550-120', 'Sinop', 'MT'),
  ('Volkswagen Gol 1.0 Flex', 'OBM7123', 'Renato Oliveira Lima', 2018, 89000, 350.00, '2026-09-25', 2, 1, '78555-000', 'Sinop', 'MT'),
  ('Chevrolet Onix Plus 1.0 Turbo', 'RPL9J45', 'Aline Ferreira Castro', 2023, 24000, 890.00, '2026-10-08', 5, 0, '78557-200', 'Sinop', 'MT'),
  ('Ford Ranger 3.2 4x4 Diesel', 'QBQ3344', 'Roberto Camargo Neves', 2019, 115000, 4200.00, '2026-09-15', 4, 1, '78550-000', 'Sinop', 'MT'),
  ('Hyundai HB20 1.0 Comfort', 'RKO8A12', 'Patricia Guimarães Luz', 2021, 41200, 550.00, '2026-10-10', 2, 0, '78550-300', 'Sinop', 'MT');
