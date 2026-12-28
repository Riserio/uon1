export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      _auditoria_base_imp: {
        Row: {
          app: string | null
          id: number
          pid: number | null
          quando: string | null
          query: string | null
          tabela: string | null
          total: number | null
        }
        ComputedFields: never
        Insert: {
          app?: string | null
          id?: number
          pid?: number | null
          quando?: string | null
          query?: string | null
          tabela?: string | null
          total?: number | null
        }
        Update: {
          app?: string | null
          id?: number
          pid?: number | null
          quando?: string | null
          query?: string | null
          tabela?: string | null
          total?: number | null
        }
        Relationships: []
      }
      _backup_funcoes: {
        Row: {
          assinatura: string | null
          definicao: string | null
          motivo: string | null
          salvo_em: string | null
        }
        ComputedFields: never
        Insert: {
          assinatura?: string | null
          definicao?: string | null
          motivo?: string | null
          salvo_em?: string | null
        }
        Update: {
          assinatura?: string | null
          definicao?: string | null
          motivo?: string | null
          salvo_em?: string | null
        }
        Relationships: []
      }
      _debug_hinova: {
        Row: {
          k: string
          v: string | null
        }
        ComputedFields: never
        Insert: {
          k: string
          v?: string | null
        }
        Update: {
          k?: string
          v?: string | null
        }
        Relationships: []
      }
      _diag2: {
        Row: {
          criado: string | null
          req_id: number | null
          rotulo: string | null
        }
        ComputedFields: never
        Insert: {
          criado?: string | null
          req_id?: number | null
          rotulo?: string | null
        }
        Update: {
          criado?: string | null
          req_id?: number | null
          rotulo?: string | null
        }
        Relationships: []
      }
      _sync_queue: {
        Row: {
          corretora_id: string
          id: number
          modulo: string
          status: string
          tentativas: number
          ultimo_erro: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corretora_id: string
          id?: number
          modulo: string
          status?: string
          tentativas?: number
          ultimo_erro?: string | null
          updated_at?: string
        }
        Update: {
          corretora_id?: string
          id?: number
          modulo?: string
          status?: string
          tentativas?: number
          ultimo_erro?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      administradora: {
        Row: {
          cnpj: string | null
          created_at: string | null
          email: string | null
          endereco: string | null
          id: string
          logo_url: string | null
          nome: string
          telefone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          cnpj?: string | null
          created_at?: string | null
          email?: string | null
          endereco?: string | null
          id?: string
          logo_url?: string | null
          nome: string
          telefone?: string | null
          updated_at?: string | null
        }
        Update: {
          cnpj?: string | null
          created_at?: string | null
          email?: string | null
          endereco?: string | null
          id?: string
          logo_url?: string | null
          nome?: string
          telefone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      alertas_ponto: {
        Row: {
          ativo: boolean | null
          created_at: string
          dias_semana: number[] | null
          enviado_em: string | null
          funcionario_id: string
          horario_programado: string | null
          id: string
          mensagem: string
          tipo: string
          updated_at: string
          visualizado_em: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string
          dias_semana?: number[] | null
          enviado_em?: string | null
          funcionario_id: string
          horario_programado?: string | null
          id?: string
          mensagem: string
          tipo: string
          updated_at?: string
          visualizado_em?: string | null
        }
        Update: {
          ativo?: boolean | null
          created_at?: string
          dias_semana?: number[] | null
          enviado_em?: string | null
          funcionario_id?: string
          horario_programado?: string | null
          id?: string
          mensagem?: string
          tipo?: string
          updated_at?: string
          visualizado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alertas_ponto_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      andamentos: {
        Row: {
          atendimento_id: string
          created_at: string
          created_by: string
          descricao: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          atendimento_id: string
          created_at?: string
          created_by: string
          descricao: string
          id?: string
          updated_at?: string
        }
        Update: {
          atendimento_id?: string
          created_at?: string
          created_by?: string
          descricao?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "andamentos_atendimento_id_fkey"
            columns: ["atendimento_id"]
            isOneToOne: false
            referencedRelation: "atendimentos"
            referencedColumns: ["id"]
          },
        ]
      }
      anexos_ponto: {
        Row: {
          arquivo_nome: string
          arquivo_url: string
          created_at: string
          data_referencia: string | null
          dias_abonados: number | null
          funcionario_id: string
          horas_abonadas: number
          id: string
          observacao: string | null
          tipo: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo_nome: string
          arquivo_url: string
          created_at?: string
          data_referencia?: string | null
          dias_abonados?: number | null
          funcionario_id: string
          horas_abonadas?: number
          id?: string
          observacao?: string | null
          tipo: string
          uploaded_by?: string | null
        }
        Update: {
          arquivo_nome?: string
          arquivo_url?: string
          created_at?: string
          data_referencia?: string | null
          dias_abonados?: number | null
          funcionario_id?: string
          horas_abonadas?: number
          id?: string
          observacao?: string | null
          tipo?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "anexos_ponto_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      api_integrations: {
        Row: {
          ambiente: string
          ativo: boolean | null
          auth_token: string
          base_url: string
          corretora_id: string
          created_at: string
          created_by: string | null
          id: string
          nome: string
          proxy_url: string | null
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ambiente?: string
          ativo?: boolean | null
          auth_token: string
          base_url: string
          corretora_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          nome: string
          proxy_url?: string | null
          tipo: string
          updated_at?: string
        }
        Update: {
          ambiente?: string
          ativo?: boolean | null
          auth_token?: string
          base_url?: string
          corretora_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          nome?: string
          proxy_url?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "api_integrations_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      app_config: {
        Row: {
          colors: Json | null
          created_at: string | null
          header_logo_url: string | null
          id: string
          login_image_url: string | null
          logo_url: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          colors?: Json | null
          created_at?: string | null
          header_logo_url?: string | null
          id?: string
          login_image_url?: string | null
          logo_url?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          colors?: Json | null
          created_at?: string | null
          header_logo_url?: string | null
          id?: string
          login_image_url?: string | null
          logo_url?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      atendimento_anexos: {
        Row: {
          arquivo_nome: string
          arquivo_tamanho: number | null
          arquivo_url: string
          atendimento_id: string
          created_at: string
          created_by: string
          id: string
          tipo_arquivo: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo_nome: string
          arquivo_tamanho?: number | null
          arquivo_url: string
          atendimento_id: string
          created_at?: string
          created_by: string
          id?: string
          tipo_arquivo?: string | null
        }
        Update: {
          arquivo_nome?: string
          arquivo_tamanho?: number | null
          arquivo_url?: string
          atendimento_id?: string
          created_at?: string
          created_by?: string
          id?: string
          tipo_arquivo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "atendimento_anexos_atendimento_id_fkey"
            columns: ["atendimento_id"]
            isOneToOne: false
            referencedRelation: "atendimentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_atendimento"
            columns: ["atendimento_id"]
            isOneToOne: false
            referencedRelation: "atendimentos"
            referencedColumns: ["id"]
          },
        ]
      }
      atendimentos: {
        Row: {
          arquivado: boolean | null
          assunto: string
          contato_id: string | null
          corretora_id: string | null
          created_at: string
          data_concluido: string | null
          data_retorno: string | null
          fluxo_concluido_id: string | null
          fluxo_concluido_nome: string | null
          fluxo_id: string | null
          id: string
          numero: number
          observacoes: string | null
          prioridade: Database["public"]["Enums"]["priority_type"]
          regressou: boolean | null
          responsavel_id: string | null
          status: string
          status_changed_at: string | null
          tags: string[] | null
          tipo_atendimento: string | null
          updated_at: string
          user_id: string
          veiculo_ano: string | null
          veiculo_fipe_codigo: string | null
          veiculo_fipe_data_consulta: string | null
          veiculo_marca: string | null
          veiculo_modelo: string | null
          veiculo_tipo: string | null
          veiculo_valor_fipe: number | null
        }
        ComputedFields: never
        Insert: {
          arquivado?: boolean | null
          assunto: string
          contato_id?: string | null
          corretora_id?: string | null
          created_at?: string
          data_concluido?: string | null
          data_retorno?: string | null
          fluxo_concluido_id?: string | null
          fluxo_concluido_nome?: string | null
          fluxo_id?: string | null
          id?: string
          numero?: number
          observacoes?: string | null
          prioridade?: Database["public"]["Enums"]["priority_type"]
          regressou?: boolean | null
          responsavel_id?: string | null
          status?: string
          status_changed_at?: string | null
          tags?: string[] | null
          tipo_atendimento?: string | null
          updated_at?: string
          user_id: string
          veiculo_ano?: string | null
          veiculo_fipe_codigo?: string | null
          veiculo_fipe_data_consulta?: string | null
          veiculo_marca?: string | null
          veiculo_modelo?: string | null
          veiculo_tipo?: string | null
          veiculo_valor_fipe?: number | null
        }
        Update: {
          arquivado?: boolean | null
          assunto?: string
          contato_id?: string | null
          corretora_id?: string | null
          created_at?: string
          data_concluido?: string | null
          data_retorno?: string | null
          fluxo_concluido_id?: string | null
          fluxo_concluido_nome?: string | null
          fluxo_id?: string | null
          id?: string
          numero?: number
          observacoes?: string | null
          prioridade?: Database["public"]["Enums"]["priority_type"]
          regressou?: boolean | null
          responsavel_id?: string | null
          status?: string
          status_changed_at?: string | null
          tags?: string[] | null
          tipo_atendimento?: string | null
          updated_at?: string
          user_id?: string
          veiculo_ano?: string | null
          veiculo_fipe_codigo?: string | null
          veiculo_fipe_data_consulta?: string | null
          veiculo_marca?: string | null
          veiculo_modelo?: string | null
          veiculo_tipo?: string | null
          veiculo_valor_fipe?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "atendimentos_contato_id_fkey"
            columns: ["contato_id"]
            isOneToOne: false
            referencedRelation: "contatos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atendimentos_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atendimentos_fluxo_concluido_id_fkey"
            columns: ["fluxo_concluido_id"]
            isOneToOne: false
            referencedRelation: "fluxos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atendimentos_fluxo_id_fkey"
            columns: ["fluxo_id"]
            isOneToOne: false
            referencedRelation: "fluxos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atendimentos_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      atendimentos_historico: {
        Row: {
          acao: string
          atendimento_id: string
          campos_alterados: Json | null
          created_at: string
          id: string
          user_id: string
          user_nome: string
          valores_anteriores: Json | null
          valores_novos: Json | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          atendimento_id: string
          campos_alterados?: Json | null
          created_at?: string
          id?: string
          user_id: string
          user_nome: string
          valores_anteriores?: Json | null
          valores_novos?: Json | null
        }
        Update: {
          acao?: string
          atendimento_id?: string
          campos_alterados?: Json | null
          created_at?: string
          id?: string
          user_id?: string
          user_nome?: string
          valores_anteriores?: Json | null
          valores_novos?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "atendimentos_historico_atendimento_id_fkey"
            columns: ["atendimento_id"]
            isOneToOne: false
            referencedRelation: "atendimentos"
            referencedColumns: ["id"]
          },
        ]
      }
      ausencias_funcionario: {
        Row: {
          arquivo_nome: string | null
          arquivo_url: string | null
          created_at: string
          created_by: string | null
          data_fim: string
          data_inicio: string
          data_referencia: string | null
          funcionario_id: string
          horas_abonadas: number
          id: string
          motivo: string | null
          tipo: string
          tipo_abono: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          arquivo_url?: string | null
          created_at?: string
          created_by?: string | null
          data_fim: string
          data_inicio: string
          data_referencia?: string | null
          funcionario_id: string
          horas_abonadas?: number
          id?: string
          motivo?: string | null
          tipo: string
          tipo_abono?: string
          updated_at?: string
        }
        Update: {
          arquivo_nome?: string | null
          arquivo_url?: string | null
          created_at?: string
          created_by?: string | null
          data_fim?: string
          data_inicio?: string
          data_referencia?: string | null
          funcionario_id?: string
          horas_abonadas?: number
          id?: string
          motivo?: string | null
          tipo?: string
          tipo_abono?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ausencias_funcionario_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      backfill_jobs: {
        Row: {
          concluido_em: string | null
          corretora_id: string
          created_at: string
          created_by: string | null
          data_fim: string
          data_inicio: string
          erro: string | null
          execucao_id: string | null
          github_run_id: string | null
          github_run_url: string | null
          id: string
          iniciado_em: string | null
          modulo: string
          progresso: number
          registros_importados: number | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          corretora_id: string
          created_at?: string
          created_by?: string | null
          data_fim: string
          data_inicio: string
          erro?: string | null
          execucao_id?: string | null
          github_run_id?: string | null
          github_run_url?: string | null
          id?: string
          iniciado_em?: string | null
          modulo: string
          progresso?: number
          registros_importados?: number | null
          status?: string
          updated_at?: string
        }
        Update: {
          concluido_em?: string | null
          corretora_id?: string
          created_at?: string
          created_by?: string | null
          data_fim?: string
          data_inicio?: string
          erro?: string | null
          execucao_id?: string | null
          github_run_id?: string | null
          github_run_url?: string | null
          id?: string
          iniciado_em?: string | null
          modulo?: string
          progresso?: number
          registros_importados?: number | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "backfill_jobs_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      backfill_pid_fat_progress: {
        Row: {
          corretora_id: string
          done_at: string
          meses_atualizados: number | null
          meses_inseridos: number | null
        }
        ComputedFields: never
        Insert: {
          corretora_id: string
          done_at?: string
          meses_atualizados?: number | null
          meses_inseridos?: number | null
        }
        Update: {
          corretora_id?: string
          done_at?: string
          meses_atualizados?: number | null
          meses_inseridos?: number | null
        }
        Relationships: []
      }
      backfill_recurrences: {
        Row: {
          ativo: boolean
          corretora_id: string
          created_at: string
          created_by: string | null
          id: string
          modulo: string
          offset_dias: number
          ultima_execucao_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          corretora_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          modulo: string
          offset_dias?: number
          ultima_execucao_em?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          corretora_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          modulo?: string
          offset_dias?: number
          ultima_execucao_em?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      banco_horas: {
        Row: {
          created_at: string
          data: string
          funcionario_id: string
          horas_esperadas: string | null
          horas_trabalhadas: string | null
          id: string
          observacao: string | null
          saldo: string | null
          tipo: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          funcionario_id: string
          horas_esperadas?: string | null
          horas_trabalhadas?: string | null
          id?: string
          observacao?: string | null
          saldo?: string | null
          tipo?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data?: string
          funcionario_id?: string
          horas_esperadas?: string | null
          horas_trabalhadas?: string | null
          id?: string
          observacao?: string | null
          saldo?: string | null
          tipo?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "banco_horas_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      base_api_jobs: {
        Row: {
          coletados: number
          corretora_id: string
          ctx: NonNullable<Json>
          cursor_off: number
          esperado: number | null
          fase: string
          iniciado_em: string
          ultimo_erro: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          coletados?: number
          corretora_id: string
          ctx?: NonNullable<Json>
          cursor_off?: number
          esperado?: number | null
          fase?: string
          iniciado_em?: string
          ultimo_erro?: string | null
          updated_at?: string
        }
        Update: {
          coletados?: number
          corretora_id?: string
          ctx?: NonNullable<Json>
          cursor_off?: number
          esperado?: number | null
          fase?: string
          iniciado_em?: string
          ultimo_erro?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "base_api_jobs_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: true
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      base_api_stg: {
        Row: {
          corretora_id: string
          seq: number
          veiculo: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          corretora_id: string
          seq?: never
          veiculo: NonNullable<Json>
        }
        Update: {
          corretora_id?: string
          seq?: never
          veiculo?: NonNullable<Json>
        }
        Relationships: []
      }
      bi_audit_logs: {
        Row: {
          acao: string
          corretora_id: string | null
          created_at: string | null
          dados_anteriores: Json | null
          dados_novos: Json | null
          descricao: string
          id: string
          modulo: string
          user_id: string
          user_nome: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          corretora_id?: string | null
          created_at?: string | null
          dados_anteriores?: Json | null
          dados_novos?: Json | null
          descricao: string
          id?: string
          modulo: string
          user_id: string
          user_nome: string
        }
        Update: {
          acao?: string
          corretora_id?: string | null
          created_at?: string | null
          dados_anteriores?: Json | null
          dados_novos?: Json | null
          descricao?: string
          id?: string
          modulo?: string
          user_id?: string
          user_nome?: string
        }
        Relationships: [
          {
            foreignKeyName: "bi_audit_logs_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      bi_filtros_padrao: {
        Row: {
          corretora_id: string | null
          created_at: string
          filtros: NonNullable<Json>
          id: string
          tela: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          corretora_id?: string | null
          created_at?: string
          filtros?: NonNullable<Json>
          id?: string
          tela: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          corretora_id?: string | null
          created_at?: string
          filtros?: NonNullable<Json>
          id?: string
          tela?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bi_filtros_padrao_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      bug_reports: {
        Row: {
          adiado_ate: string | null
          anexos: Json | null
          aprovado_em: string | null
          aprovado_por: string | null
          arquivado: boolean
          avisado_em: string | null
          categoria: string
          created_at: string
          descricao: string
          diagnostico: Json | null
          id: string
          instrucao_correcao: string | null
          previsao_entrega: string | null
          protocolo: string | null
          resolvido_em: string | null
          severidade: string
          status: string
          titulo: string
          updated_at: string
          url: string | null
          user_email: string | null
          user_id: string | null
          user_role: string | null
          validacao: string | null
          validacao_comentario: string | null
          validacao_em: string | null
          vezes_adiado: number
        }
        ComputedFields: never
        Insert: {
          adiado_ate?: string | null
          anexos?: Json | null
          aprovado_em?: string | null
          aprovado_por?: string | null
          arquivado?: boolean
          avisado_em?: string | null
          categoria?: string
          created_at?: string
          descricao: string
          diagnostico?: Json | null
          id?: string
          instrucao_correcao?: string | null
          previsao_entrega?: string | null
          protocolo?: string | null
          resolvido_em?: string | null
          severidade?: string
          status?: string
          titulo: string
          updated_at?: string
          url?: string | null
          user_email?: string | null
          user_id?: string | null
          user_role?: string | null
          validacao?: string | null
          validacao_comentario?: string | null
          validacao_em?: string | null
          vezes_adiado?: number
        }
        Update: {
          adiado_ate?: string | null
          anexos?: Json | null
          aprovado_em?: string | null
          aprovado_por?: string | null
          arquivado?: boolean
          avisado_em?: string | null
          categoria?: string
          created_at?: string
          descricao?: string
          diagnostico?: Json | null
          id?: string
          instrucao_correcao?: string | null
          previsao_entrega?: string | null
          protocolo?: string | null
          resolvido_em?: string | null
          severidade?: string
          status?: string
          titulo?: string
          updated_at?: string
          url?: string | null
          user_email?: string | null
          user_id?: string | null
          user_role?: string | null
          validacao?: string | null
          validacao_comentario?: string | null
          validacao_em?: string | null
          vezes_adiado?: number
        }
        Relationships: []
      }
      cadastro_importacoes: {
        Row: {
          ativo: boolean | null
          corretora_id: string | null
          created_at: string
          id: string
          nome_arquivo: string
          total_registros: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          corretora_id?: string | null
          created_at?: string
          id?: string
          nome_arquivo: string
          total_registros?: number | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean | null
          corretora_id?: string | null
          created_at?: string
          id?: string
          nome_arquivo?: string
          total_registros?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cadastro_importacoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      cadastro_registros: {
        Row: {
          ano_veiculo: string | null
          chassi: string | null
          cidade: string | null
          cooperativa: string | null
          cpf: string | null
          created_at: string
          dados_extras: Json | null
          data_adesao: string | null
          data_cadastro: string | null
          estado: string | null
          id: string
          importacao_id: string
          marca_veiculo: string | null
          modelo_veiculo: string | null
          nome: string | null
          placa: string | null
          regional: string | null
          situacao: string | null
          valor_protegido: number | null
        }
        ComputedFields: never
        Insert: {
          ano_veiculo?: string | null
          chassi?: string | null
          cidade?: string | null
          cooperativa?: string | null
          cpf?: string | null
          created_at?: string
          dados_extras?: Json | null
          data_adesao?: string | null
          data_cadastro?: string | null
          estado?: string | null
          id?: string
          importacao_id: string
          marca_veiculo?: string | null
          modelo_veiculo?: string | null
          nome?: string | null
          placa?: string | null
          regional?: string | null
          situacao?: string | null
          valor_protegido?: number | null
        }
        Update: {
          ano_veiculo?: string | null
          chassi?: string | null
          cidade?: string | null
          cooperativa?: string | null
          cpf?: string | null
          created_at?: string
          dados_extras?: Json | null
          data_adesao?: string | null
          data_cadastro?: string | null
          estado?: string | null
          id?: string
          importacao_id?: string
          marca_veiculo?: string | null
          modelo_veiculo?: string | null
          nome?: string | null
          placa?: string | null
          regional?: string | null
          situacao?: string | null
          valor_protegido?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cadastro_registros_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "cadastro_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      cargo_menu_permissions: {
        Row: {
          cargo_id: string
          created_at: string
          created_by: string | null
          id: string
          menu_item: string
          pode_editar: boolean
          pode_visualizar: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cargo_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          menu_item: string
          pode_editar?: boolean
          pode_visualizar?: boolean
          updated_at?: string
        }
        Update: {
          cargo_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          menu_item?: string
          pode_editar?: boolean
          pode_visualizar?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cargo_menu_permissions_cargo_id_fkey"
            columns: ["cargo_id"]
            isOneToOne: false
            referencedRelation: "cargos"
            referencedColumns: ["id"]
          },
        ]
      }
      cargos: {
        Row: {
          ativo: boolean
          cor: string | null
          created_at: string
          created_by: string | null
          descricao: string | null
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cor?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      categorias_financeiras: {
        Row: {
          ativo: boolean
          cor: string
          corretora_id: string | null
          created_at: string
          descricao: string | null
          id: string
          nivel: number
          nome: string
          parent_id: string | null
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string
          corretora_id?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          nivel?: number
          nome: string
          parent_id?: string | null
          tipo: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cor?: string
          corretora_id?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          nivel?: number
          nome?: string
          parent_id?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categorias_financeiras_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categorias_financeiras_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categorias_financeiras"
            referencedColumns: ["id"]
          },
        ]
      }
      centros_custo: {
        Row: {
          ativo: boolean
          cor: string
          corretora_id: string | null
          created_at: string
          descricao: string | null
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string
          corretora_id?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cor?: string
          corretora_id?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "centros_custo_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes_gestao: {
        Row: {
          ativo: boolean
          cep: string | null
          cidade: string | null
          created_at: string
          created_by: string | null
          documento: string | null
          email: string | null
          endereco: string | null
          estado: string | null
          id: string
          nome: string
          observacoes: string | null
          telefone: string | null
          tipo_documento: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cep?: string | null
          cidade?: string | null
          created_at?: string
          created_by?: string | null
          documento?: string | null
          email?: string | null
          endereco?: string | null
          estado?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          telefone?: string | null
          tipo_documento?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cep?: string | null
          cidade?: string | null
          created_at?: string
          created_by?: string | null
          documento?: string | null
          email?: string | null
          endereco?: string | null
          estado?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          telefone?: string | null
          tipo_documento?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      cobranca_automacao_config: {
        Row: {
          ativo: boolean
          corretora_id: string
          created_at: string
          filtro_boletos_anteriores: string | null
          filtro_data_fim: string | null
          filtro_data_inicio: string | null
          filtro_periodo_tipo: string | null
          filtro_referencia: string | null
          filtro_situacoes: Json | null
          hinova_codigo_cliente: string | null
          hinova_pass: string
          hinova_url: string
          hinova_user: string
          hora_agendada: string | null
          id: string
          inadimplencia_base: string
          layout_relatorio: string | null
          tipos_boleto_relatorio: string[] | null
          ultima_execucao: string | null
          ultima_origem: string | null
          ultimo_erro: string | null
          ultimo_status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          corretora_id: string
          created_at?: string
          filtro_boletos_anteriores?: string | null
          filtro_data_fim?: string | null
          filtro_data_inicio?: string | null
          filtro_periodo_tipo?: string | null
          filtro_referencia?: string | null
          filtro_situacoes?: Json | null
          hinova_codigo_cliente?: string | null
          hinova_pass?: string
          hinova_url?: string
          hinova_user?: string
          hora_agendada?: string | null
          id?: string
          inadimplencia_base?: string
          layout_relatorio?: string | null
          tipos_boleto_relatorio?: string[] | null
          ultima_execucao?: string | null
          ultima_origem?: string | null
          ultimo_erro?: string | null
          ultimo_status?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          corretora_id?: string
          created_at?: string
          filtro_boletos_anteriores?: string | null
          filtro_data_fim?: string | null
          filtro_data_inicio?: string | null
          filtro_periodo_tipo?: string | null
          filtro_referencia?: string | null
          filtro_situacoes?: Json | null
          hinova_codigo_cliente?: string | null
          hinova_pass?: string
          hinova_url?: string
          hinova_user?: string
          hora_agendada?: string | null
          id?: string
          inadimplencia_base?: string
          layout_relatorio?: string | null
          tipos_boleto_relatorio?: string[] | null
          ultima_execucao?: string | null
          ultima_origem?: string | null
          ultimo_erro?: string | null
          ultimo_status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cobranca_automacao_config_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: true
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      cobranca_automacao_execucoes: {
        Row: {
          bytes_baixados: number | null
          bytes_total: number | null
          config_id: string
          corretora_id: string
          created_at: string
          duracao_segundos: number | null
          erro: string | null
          etapa_atual: string | null
          filtros_aplicados: Json | null
          finalizado_at: string | null
          github_run_id: string | null
          github_run_url: string | null
          id: string
          iniciado_por: string | null
          mensagem: string | null
          nome_arquivo: string | null
          progresso_download: number | null
          progresso_importacao: number | null
          proxima_tentativa_at: string | null
          registros_processados: number | null
          registros_total: number | null
          retry_count: number | null
          status: string
          tipo_disparo: string | null
        }
        ComputedFields: never
        Insert: {
          bytes_baixados?: number | null
          bytes_total?: number | null
          config_id: string
          corretora_id: string
          created_at?: string
          duracao_segundos?: number | null
          erro?: string | null
          etapa_atual?: string | null
          filtros_aplicados?: Json | null
          finalizado_at?: string | null
          github_run_id?: string | null
          github_run_url?: string | null
          id?: string
          iniciado_por?: string | null
          mensagem?: string | null
          nome_arquivo?: string | null
          progresso_download?: number | null
          progresso_importacao?: number | null
          proxima_tentativa_at?: string | null
          registros_processados?: number | null
          registros_total?: number | null
          retry_count?: number | null
          status?: string
          tipo_disparo?: string | null
        }
        Update: {
          bytes_baixados?: number | null
          bytes_total?: number | null
          config_id?: string
          corretora_id?: string
          created_at?: string
          duracao_segundos?: number | null
          erro?: string | null
          etapa_atual?: string | null
          filtros_aplicados?: Json | null
          finalizado_at?: string | null
          github_run_id?: string | null
          github_run_url?: string | null
          id?: string
          iniciado_por?: string | null
          mensagem?: string | null
          nome_arquivo?: string | null
          progresso_download?: number | null
          progresso_importacao?: number | null
          proxima_tentativa_at?: string | null
          registros_processados?: number | null
          registros_total?: number | null
          retry_count?: number | null
          status?: string
          tipo_disparo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cobranca_automacao_execucoes_config_id_fkey"
            columns: ["config_id"]
            isOneToOne: false
            referencedRelation: "cobranca_automacao_config"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cobranca_automacao_execucoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      cobranca_boletos: {
        Row: {
          cooperativa: string | null
          created_at: string
          dados_extras: Json | null
          data_pagamento: string | null
          data_vencimento: string | null
          data_vencimento_original: string | null
          dedup_key: string | null
          dia_vencimento_veiculo: number | null
          id: string
          importacao_id: string
          nome: string | null
          nome_norm: string | null
          placas: string | null
          qtde_dias_atraso_vencimento_original: number | null
          regional_boleto: string | null
          situacao: string | null
          valor: number | null
          voluntario: string | null
        }
        ComputedFields: never
        Insert: {
          cooperativa?: string | null
          created_at?: string
          dados_extras?: Json | null
          data_pagamento?: string | null
          data_vencimento?: string | null
          data_vencimento_original?: string | null
          dedup_key?: string | null
          dia_vencimento_veiculo?: number | null
          id?: string
          importacao_id: string
          nome?: string | null
          nome_norm?: string | null
          placas?: string | null
          qtde_dias_atraso_vencimento_original?: number | null
          regional_boleto?: string | null
          situacao?: string | null
          valor?: number | null
          voluntario?: string | null
        }
        Update: {
          cooperativa?: string | null
          created_at?: string
          dados_extras?: Json | null
          data_pagamento?: string | null
          data_vencimento?: string | null
          data_vencimento_original?: string | null
          dedup_key?: string | null
          dia_vencimento_veiculo?: number | null
          id?: string
          importacao_id?: string
          nome?: string | null
          nome_norm?: string | null
          placas?: string | null
          qtde_dias_atraso_vencimento_original?: number | null
          regional_boleto?: string | null
          situacao?: string | null
          valor?: number | null
          voluntario?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cobranca_boletos_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "cobranca_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      cobranca_dashboard_cache: {
        Row: {
          cache_key: string
          computed_at: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          computed_at?: string
          payload: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          computed_at?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      cobranca_importacoes: {
        Row: {
          ativo: boolean | null
          corretora_id: string | null
          created_at: string
          id: string
          meta: Json | null
          nome_arquivo: string
          total_registros: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          corretora_id?: string | null
          created_at?: string
          id?: string
          meta?: Json | null
          nome_arquivo: string
          total_registros?: number | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean | null
          corretora_id?: string | null
          created_at?: string
          id?: string
          meta?: Json | null
          nome_arquivo?: string
          total_registros?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cobranca_importacoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      cobranca_inadimplencia_config: {
        Row: {
          corretora_id: string
          created_at: string
          dia: number
          id: string
          mes_referencia: string
          percentual_referencia: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corretora_id: string
          created_at?: string
          dia: number
          id?: string
          mes_referencia: string
          percentual_referencia?: number
          updated_at?: string
        }
        Update: {
          corretora_id?: string
          created_at?: string
          dia?: number
          id?: string
          mes_referencia?: string
          percentual_referencia?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cobranca_inadimplencia_config_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      cobranca_inadimplencia_historico: {
        Row: {
          corretora_id: string
          created_at: string
          data_registro: string
          dia: number
          id: string
          mes_referencia: string
          percentual_inadimplencia: number
          qtde_abertos: number
          qtde_emitidos: number
        }
        ComputedFields: never
        Insert: {
          corretora_id: string
          created_at?: string
          data_registro: string
          dia: number
          id?: string
          mes_referencia: string
          percentual_inadimplencia?: number
          qtde_abertos?: number
          qtde_emitidos?: number
        }
        Update: {
          corretora_id?: string
          created_at?: string
          data_registro?: string
          dia?: number
          id?: string
          mes_referencia?: string
          percentual_inadimplencia?: number
          qtde_abertos?: number
          qtde_emitidos?: number
        }
        Relationships: [
          {
            foreignKeyName: "cobranca_inadimplencia_historico_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      cobranca_tipos_boleto: {
        Row: {
          descricao: string | null
          grupo: string
          ordem: number
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          descricao?: string | null
          grupo?: string
          ordem?: number
          tipo: string
          updated_at?: string
        }
        Update: {
          descricao?: string | null
          grupo?: string
          ordem?: number
          tipo?: string
          updated_at?: string
        }
        Relationships: []
      }
      cobrancas_gestao: {
        Row: {
          aviso_enviado: boolean
          cliente_id: string
          created_at: string
          created_by: string | null
          data_pagamento: string | null
          data_vencimento: string
          descricao: string
          id: string
          link_pagamento: string | null
          metodo_pagamento: string | null
          observacoes: string | null
          recorrencia: string
          recorrencia_pai_id: string | null
          status: string
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          aviso_enviado?: boolean
          cliente_id: string
          created_at?: string
          created_by?: string | null
          data_pagamento?: string | null
          data_vencimento: string
          descricao: string
          id?: string
          link_pagamento?: string | null
          metodo_pagamento?: string | null
          observacoes?: string | null
          recorrencia?: string
          recorrencia_pai_id?: string | null
          status?: string
          updated_at?: string
          valor: number
        }
        Update: {
          aviso_enviado?: boolean
          cliente_id?: string
          created_at?: string
          created_by?: string | null
          data_pagamento?: string | null
          data_vencimento?: string
          descricao?: string
          id?: string
          link_pagamento?: string | null
          metodo_pagamento?: string | null
          observacoes?: string | null
          recorrencia?: string
          recorrencia_pai_id?: string | null
          status?: string
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "cobrancas_gestao_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes_gestao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cobrancas_gestao_recorrencia_pai_id_fkey"
            columns: ["recorrencia_pai_id"]
            isOneToOne: false
            referencedRelation: "cobrancas_gestao"
            referencedColumns: ["id"]
          },
        ]
      }
      comercial_auditoria: {
        Row: {
          acao: string
          dados_antes: Json | null
          dados_depois: Json | null
          data_hora: string
          dono_id: string | null
          entidade: string
          entidade_id: string | null
          gerente_id: string | null
          id: number
          lider_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          dados_antes?: Json | null
          dados_depois?: Json | null
          data_hora?: string
          dono_id?: string | null
          entidade: string
          entidade_id?: string | null
          gerente_id?: string | null
          id?: number
          lider_id?: string | null
          user_id?: string | null
        }
        Update: {
          acao?: string
          dados_antes?: Json | null
          dados_depois?: Json | null
          data_hora?: string
          dono_id?: string | null
          entidade?: string
          entidade_id?: string | null
          gerente_id?: string | null
          id?: number
          lider_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      comercial_comentarios: {
        Row: {
          autor_id: string
          created_at: string
          entidade: string
          entidade_id: string
          id: string
          texto: string
        }
        ComputedFields: never
        Insert: {
          autor_id?: string
          created_at?: string
          entidade: string
          entidade_id: string
          id?: string
          texto: string
        }
        Update: {
          autor_id?: string
          created_at?: string
          entidade?: string
          entidade_id?: string
          id?: string
          texto?: string
        }
        Relationships: []
      }
      comercial_cotacoes: {
        Row: {
          aceite_canal: string | null
          aceite_contato: string | null
          aceite_em: string | null
          aceite_ip: string | null
          aceite_termos: Json | null
          aceite_user_agent: string | null
          arquivado_em: string | null
          arquivado_por: string | null
          cancelada_em: string | null
          cancelada_por: string | null
          cancelamento_solicitado_em: string | null
          cancelamento_solicitado_por: string | null
          cliente_email: string | null
          cliente_telefone: string | null
          contrato_id: string | null
          created_at: string
          created_by: string | null
          descricao: string | null
          emitida_em: string | null
          gerente_id: string | null
          id: string
          lead_id: string
          lider_id: string | null
          motivo_cancelamento: string | null
          motivo_recusa: string | null
          numero: number
          produto: string | null
          proposta_canais: string[] | null
          proposta_enviada_em: string | null
          proposta_token: string | null
          proposta_vista_em: string | null
          recusada_em: string | null
          sessao_expira_em: string | null
          sessao_hash: string | null
          status: string
          status_anterior: string | null
          template_id: string | null
          termos: NonNullable<Json>
          updated_at: string
          validade_ate: string | null
          valor: number
          vendedor_id: string | null
        }
        ComputedFields: never
        Insert: {
          aceite_canal?: string | null
          aceite_contato?: string | null
          aceite_em?: string | null
          aceite_ip?: string | null
          aceite_termos?: Json | null
          aceite_user_agent?: string | null
          arquivado_em?: string | null
          arquivado_por?: string | null
          cancelada_em?: string | null
          cancelada_por?: string | null
          cancelamento_solicitado_em?: string | null
          cancelamento_solicitado_por?: string | null
          cliente_email?: string | null
          cliente_telefone?: string | null
          contrato_id?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          emitida_em?: string | null
          gerente_id?: string | null
          id?: string
          lead_id: string
          lider_id?: string | null
          motivo_cancelamento?: string | null
          motivo_recusa?: string | null
          numero?: number
          produto?: string | null
          proposta_canais?: string[] | null
          proposta_enviada_em?: string | null
          proposta_token?: string | null
          proposta_vista_em?: string | null
          recusada_em?: string | null
          sessao_expira_em?: string | null
          sessao_hash?: string | null
          status?: string
          status_anterior?: string | null
          template_id?: string | null
          termos?: NonNullable<Json>
          updated_at?: string
          validade_ate?: string | null
          valor?: number
          vendedor_id?: string | null
        }
        Update: {
          aceite_canal?: string | null
          aceite_contato?: string | null
          aceite_em?: string | null
          aceite_ip?: string | null
          aceite_termos?: Json | null
          aceite_user_agent?: string | null
          arquivado_em?: string | null
          arquivado_por?: string | null
          cancelada_em?: string | null
          cancelada_por?: string | null
          cancelamento_solicitado_em?: string | null
          cancelamento_solicitado_por?: string | null
          cliente_email?: string | null
          cliente_telefone?: string | null
          contrato_id?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          emitida_em?: string | null
          gerente_id?: string | null
          id?: string
          lead_id?: string
          lider_id?: string | null
          motivo_cancelamento?: string | null
          motivo_recusa?: string | null
          numero?: number
          produto?: string | null
          proposta_canais?: string[] | null
          proposta_enviada_em?: string | null
          proposta_token?: string | null
          proposta_vista_em?: string | null
          recusada_em?: string | null
          sessao_expira_em?: string | null
          sessao_hash?: string | null
          status?: string
          status_anterior?: string | null
          template_id?: string | null
          termos?: NonNullable<Json>
          updated_at?: string
          validade_ate?: string | null
          valor?: number
          vendedor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comercial_cotacoes_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comercial_cotacoes_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "comercial_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comercial_cotacoes_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "contrato_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comercial_cotacoes_vendedor_id_fkey"
            columns: ["vendedor_id"]
            isOneToOne: false
            referencedRelation: "comercial_vendedores"
            referencedColumns: ["id"]
          },
        ]
      }
      comercial_etapas: {
        Row: {
          acao: string | null
          cor: string
          created_at: string
          funil_id: string
          id: string
          nome: string
          ordem: number
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acao?: string | null
          cor?: string
          created_at?: string
          funil_id: string
          id?: string
          nome: string
          ordem?: number
          tipo?: string
          updated_at?: string
        }
        Update: {
          acao?: string | null
          cor?: string
          created_at?: string
          funil_id?: string
          id?: string
          nome?: string
          ordem?: number
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comercial_etapas_funil_id_fkey"
            columns: ["funil_id"]
            isOneToOne: false
            referencedRelation: "comercial_funis"
            referencedColumns: ["id"]
          },
        ]
      }
      comercial_funis: {
        Row: {
          ativo: boolean
          created_at: string
          created_by: string | null
          descricao: string | null
          formulario_id: string | null
          id: string
          nome: string
          produtos: string[]
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          formulario_id?: string | null
          id?: string
          nome: string
          produtos?: string[]
          slug: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          formulario_id?: string | null
          id?: string
          nome?: string
          produtos?: string[]
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comercial_funis_formulario_id_fkey"
            columns: ["formulario_id"]
            isOneToOne: false
            referencedRelation: "formularios"
            referencedColumns: ["id"]
          },
        ]
      }
      comercial_lead_historico: {
        Row: {
          created_at: string
          etapa_de: string | null
          etapa_para: string | null
          id: string
          lead_id: string
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          etapa_de?: string | null
          etapa_para?: string | null
          id?: string
          lead_id: string
          usuario_id?: string | null
        }
        Update: {
          created_at?: string
          etapa_de?: string | null
          etapa_para?: string | null
          id?: string
          lead_id?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comercial_lead_historico_etapa_de_fkey"
            columns: ["etapa_de"]
            isOneToOne: false
            referencedRelation: "comercial_etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comercial_lead_historico_etapa_para_fkey"
            columns: ["etapa_para"]
            isOneToOne: false
            referencedRelation: "comercial_etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comercial_lead_historico_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "comercial_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      comercial_lead_passos: {
        Row: {
          created_at: string
          dados: NonNullable<Json>
          etapa_de: string | null
          etapa_para: string | null
          evento_id: string | null
          id: string
          lead_id: string
          tipo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dados?: NonNullable<Json>
          etapa_de?: string | null
          etapa_para?: string | null
          evento_id?: string | null
          id?: string
          lead_id: string
          tipo: string
          user_id?: string
        }
        Update: {
          created_at?: string
          dados?: NonNullable<Json>
          etapa_de?: string | null
          etapa_para?: string | null
          evento_id?: string | null
          id?: string
          lead_id?: string
          tipo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comercial_lead_passos_etapa_de_fkey"
            columns: ["etapa_de"]
            isOneToOne: false
            referencedRelation: "comercial_etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comercial_lead_passos_etapa_para_fkey"
            columns: ["etapa_para"]
            isOneToOne: false
            referencedRelation: "comercial_etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comercial_lead_passos_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comercial_lead_passos_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "comercial_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      comercial_leads: {
        Row: {
          arquivado_em: string | null
          arquivado_por: string | null
          associacao: string | null
          cargo: string | null
          created_at: string
          created_by: string | null
          etapa_alterada_em: string
          etapa_id: string
          funil_id: string
          gerente_id: string | null
          id: string
          indicacao_externa: boolean
          indicador_nome: string | null
          lider_id: string | null
          motivo_perda: string | null
          nome: string
          observacoes: string | null
          origem: string
          produto: string | null
          proximo_contato_em: string | null
          reuniao_em: string | null
          updated_at: string
          vendedor_id: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          arquivado_em?: string | null
          arquivado_por?: string | null
          associacao?: string | null
          cargo?: string | null
          created_at?: string
          created_by?: string | null
          etapa_alterada_em?: string
          etapa_id: string
          funil_id: string
          gerente_id?: string | null
          id?: string
          indicacao_externa?: boolean
          indicador_nome?: string | null
          lider_id?: string | null
          motivo_perda?: string | null
          nome: string
          observacoes?: string | null
          origem?: string
          produto?: string | null
          proximo_contato_em?: string | null
          reuniao_em?: string | null
          updated_at?: string
          vendedor_id?: string | null
          whatsapp?: string | null
        }
        Update: {
          arquivado_em?: string | null
          arquivado_por?: string | null
          associacao?: string | null
          cargo?: string | null
          created_at?: string
          created_by?: string | null
          etapa_alterada_em?: string
          etapa_id?: string
          funil_id?: string
          gerente_id?: string | null
          id?: string
          indicacao_externa?: boolean
          indicador_nome?: string | null
          lider_id?: string | null
          motivo_perda?: string | null
          nome?: string
          observacoes?: string | null
          origem?: string
          produto?: string | null
          proximo_contato_em?: string | null
          reuniao_em?: string | null
          updated_at?: string
          vendedor_id?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comercial_leads_etapa_id_fkey"
            columns: ["etapa_id"]
            isOneToOne: false
            referencedRelation: "comercial_etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comercial_leads_funil_id_fkey"
            columns: ["funil_id"]
            isOneToOne: false
            referencedRelation: "comercial_funis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comercial_leads_vendedor_id_fkey"
            columns: ["vendedor_id"]
            isOneToOne: false
            referencedRelation: "comercial_vendedores"
            referencedColumns: ["id"]
          },
        ]
      }
      comercial_lembretes_cliente: {
        Row: {
          ativo: boolean
          cada_dias: number
          canais: string[]
          created_at: string
          criado_por: string
          email: string | null
          encerrado_motivo: string | null
          enviados: number
          falhas: number
          lead_id: string
          max_envios: number
          proximo_em: string
          telefone: string | null
          ultimo_em: string | null
          ultimo_erro: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cada_dias: number
          canais: string[]
          created_at?: string
          criado_por?: string
          email?: string | null
          encerrado_motivo?: string | null
          enviados?: number
          falhas?: number
          lead_id: string
          max_envios?: number
          proximo_em: string
          telefone?: string | null
          ultimo_em?: string | null
          ultimo_erro?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cada_dias?: number
          canais?: string[]
          created_at?: string
          criado_por?: string
          email?: string | null
          encerrado_motivo?: string | null
          enviados?: number
          falhas?: number
          lead_id?: string
          max_envios?: number
          proximo_em?: string
          telefone?: string | null
          ultimo_em?: string | null
          ultimo_erro?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comercial_lembretes_cliente_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "comercial_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      comercial_notificacoes: {
        Row: {
          autor_id: string | null
          created_at: string
          entidade: string
          entidade_id: string
          id: string
          lida_em: string | null
          texto: string | null
          tipo: string
          titulo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          autor_id?: string | null
          created_at?: string
          entidade: string
          entidade_id: string
          id?: string
          lida_em?: string | null
          texto?: string | null
          tipo: string
          titulo: string
          user_id: string
        }
        Update: {
          autor_id?: string | null
          created_at?: string
          entidade?: string
          entidade_id?: string
          id?: string
          lida_em?: string | null
          texto?: string | null
          tipo?: string
          titulo?: string
          user_id?: string
        }
        Relationships: []
      }
      comercial_produtos_contrato: {
        Row: {
          ativo: boolean
          minimos: NonNullable<Json>
          produto: string
          template_id: string | null
          travados: string[]
          updated_at: string
          updated_by: string | null
          valores: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          minimos?: NonNullable<Json>
          produto: string
          template_id?: string | null
          travados?: string[]
          updated_at?: string
          updated_by?: string | null
          valores?: NonNullable<Json>
        }
        Update: {
          ativo?: boolean
          minimos?: NonNullable<Json>
          produto?: string
          template_id?: string | null
          travados?: string[]
          updated_at?: string
          updated_by?: string | null
          valores?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "comercial_produtos_contrato_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "contrato_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      comercial_proposta_codigos: {
        Row: {
          canal: string
          cotacao_id: string
          created_at: string
          destino: string | null
          expira_em: string
          hash_codigo: string
          id: string
          tentativas: number
          usado_em: string | null
        }
        ComputedFields: never
        Insert: {
          canal: string
          cotacao_id: string
          created_at?: string
          destino?: string | null
          expira_em: string
          hash_codigo: string
          id?: string
          tentativas?: number
          usado_em?: string | null
        }
        Update: {
          canal?: string
          cotacao_id?: string
          created_at?: string
          destino?: string | null
          expira_em?: string
          hash_codigo?: string
          id?: string
          tentativas?: number
          usado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comercial_proposta_codigos_cotacao_id_fkey"
            columns: ["cotacao_id"]
            isOneToOne: false
            referencedRelation: "comercial_cotacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      comercial_vendedores: {
        Row: {
          ativo: boolean
          codigo: string
          created_at: string
          created_by: string | null
          email: string | null
          id: string
          nome: string
          profile_id: string | null
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          codigo: string
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          nome: string
          profile_id?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          ativo?: boolean
          codigo?: string
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          nome?: string
          profile_id?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comercial_vendedores_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      comunicados: {
        Row: {
          ativo: boolean
          created_at: string
          criado_por: string
          id: string
          imagem_url: string | null
          link: string | null
          mensagem: string
          newsletter_enviado_em: string | null
          publico: boolean
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          criado_por: string
          id?: string
          imagem_url?: string | null
          link?: string | null
          mensagem: string
          newsletter_enviado_em?: string | null
          publico?: boolean
          titulo: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          criado_por?: string
          id?: string
          imagem_url?: string | null
          link?: string | null
          mensagem?: string
          newsletter_enviado_em?: string | null
          publico?: boolean
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      consultas_veiculo: {
        Row: {
          corretora_id: string | null
          data_consulta: string
          erro: string | null
          fonte: string
          id: string
          placa: string
          renavam: string | null
          resultado_json: Json | null
          sucesso: boolean
          uf: string | null
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          corretora_id?: string | null
          data_consulta?: string
          erro?: string | null
          fonte?: string
          id?: string
          placa: string
          renavam?: string | null
          resultado_json?: Json | null
          sucesso?: boolean
          uf?: string | null
          usuario_id: string
        }
        Update: {
          corretora_id?: string | null
          data_consulta?: string
          erro?: string | null
          fonte?: string
          id?: string
          placa?: string
          renavam?: string | null
          resultado_json?: Json | null
          sucesso?: boolean
          uf?: string | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultas_veiculo_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      contatos: {
        Row: {
          cargo: string | null
          corretora_id: string | null
          created_at: string
          created_by: string | null
          email: string | null
          facebook: string | null
          id: string
          instagram: string | null
          linkedin: string | null
          nome: string
          observacoes: string | null
          telefone: string | null
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          cargo?: string | null
          corretora_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          facebook?: string | null
          id?: string
          instagram?: string | null
          linkedin?: string | null
          nome: string
          observacoes?: string | null
          telefone?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          cargo?: string | null
          corretora_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          facebook?: string | null
          id?: string
          instagram?: string | null
          linkedin?: string | null
          nome?: string
          observacoes?: string | null
          telefone?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contatos_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_assinaturas: {
        Row: {
          aceite_termos_em: string | null
          assinado_em: string | null
          assinatura_url: string | null
          bloqueado_ate: string | null
          canais: string[]
          canal_validado: string | null
          contato_validado: string | null
          contrato_id: string
          cpf: string | null
          created_at: string
          email: string
          enviado_em: string | null
          hash_documento: string | null
          id: string
          ip_assinatura: string | null
          latitude: number | null
          lembretes_enviados: number[]
          link_expires_at: string | null
          link_token: string | null
          longitude: number | null
          motivo_recusa: string | null
          nome: string
          notificado_em: string | null
          ordem: number | null
          posicoes: Json | null
          recusado_em: string | null
          status: string
          telefone: string | null
          tipo: string
          ultimo_lembrete_em: string | null
          updated_at: string
          user_agent: string | null
          visualizado_em: string | null
        }
        ComputedFields: never
        Insert: {
          aceite_termos_em?: string | null
          assinado_em?: string | null
          assinatura_url?: string | null
          bloqueado_ate?: string | null
          canais?: string[]
          canal_validado?: string | null
          contato_validado?: string | null
          contrato_id: string
          cpf?: string | null
          created_at?: string
          email: string
          enviado_em?: string | null
          hash_documento?: string | null
          id?: string
          ip_assinatura?: string | null
          latitude?: number | null
          lembretes_enviados?: number[]
          link_expires_at?: string | null
          link_token?: string | null
          longitude?: number | null
          motivo_recusa?: string | null
          nome: string
          notificado_em?: string | null
          ordem?: number | null
          posicoes?: Json | null
          recusado_em?: string | null
          status?: string
          telefone?: string | null
          tipo?: string
          ultimo_lembrete_em?: string | null
          updated_at?: string
          user_agent?: string | null
          visualizado_em?: string | null
        }
        Update: {
          aceite_termos_em?: string | null
          assinado_em?: string | null
          assinatura_url?: string | null
          bloqueado_ate?: string | null
          canais?: string[]
          canal_validado?: string | null
          contato_validado?: string | null
          contrato_id?: string
          cpf?: string | null
          created_at?: string
          email?: string
          enviado_em?: string | null
          hash_documento?: string | null
          id?: string
          ip_assinatura?: string | null
          latitude?: number | null
          lembretes_enviados?: number[]
          link_expires_at?: string | null
          link_token?: string | null
          longitude?: number | null
          motivo_recusa?: string | null
          nome?: string
          notificado_em?: string | null
          ordem?: number | null
          posicoes?: Json | null
          recusado_em?: string | null
          status?: string
          telefone?: string | null
          tipo?: string
          ultimo_lembrete_em?: string | null
          updated_at?: string
          user_agent?: string | null
          visualizado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contrato_assinaturas_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_codigos_assinatura: {
        Row: {
          assinatura_id: string
          canal: string
          created_at: string
          destino: string | null
          expira_em: string
          hash_codigo: string
          id: string
          tentativas: number
          usado_em: string | null
        }
        ComputedFields: never
        Insert: {
          assinatura_id: string
          canal: string
          created_at?: string
          destino?: string | null
          expira_em: string
          hash_codigo: string
          id?: string
          tentativas?: number
          usado_em?: string | null
        }
        Update: {
          assinatura_id?: string
          canal?: string
          created_at?: string
          destino?: string | null
          expira_em?: string
          hash_codigo?: string
          id?: string
          tentativas?: number
          usado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contrato_codigos_assinatura_assinatura_id_fkey"
            columns: ["assinatura_id"]
            isOneToOne: false
            referencedRelation: "contrato_assinaturas"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_historico: {
        Row: {
          acao: string
          assinatura_id: string | null
          canal: string | null
          contrato_id: string
          created_at: string
          dados: Json | null
          descricao: string | null
          id: string
          ip: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          assinatura_id?: string | null
          canal?: string | null
          contrato_id: string
          created_at?: string
          dados?: Json | null
          descricao?: string | null
          id?: string
          ip?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          acao?: string
          assinatura_id?: string | null
          canal?: string | null
          contrato_id?: string
          created_at?: string
          dados?: Json | null
          descricao?: string | null
          id?: string
          ip?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contrato_historico_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_signatarios_salvos: {
        Row: {
          corretora_id: string | null
          created_at: string
          criado_por: string | null
          documento: string | null
          email: string | null
          endereco: string | null
          id: string
          nome: string
          observacoes: string | null
          papel: string | null
          representante_legal: string | null
          telefone: string | null
          tipo_pessoa: string
          ultimo_uso_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corretora_id?: string | null
          created_at?: string
          criado_por?: string | null
          documento?: string | null
          email?: string | null
          endereco?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          papel?: string | null
          representante_legal?: string | null
          telefone?: string | null
          tipo_pessoa?: string
          ultimo_uso_em?: string | null
          updated_at?: string
        }
        Update: {
          corretora_id?: string | null
          created_at?: string
          criado_por?: string | null
          documento?: string | null
          email?: string | null
          endereco?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          papel?: string | null
          representante_legal?: string | null
          telefone?: string | null
          tipo_pessoa?: string
          ultimo_uso_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contrato_signatarios_salvos_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_template_versoes: {
        Row: {
          campos: NonNullable<Json>
          conteudo_html: string
          contratada: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: string
          signatario_contratada: NonNullable<Json>
          template_id: string
          versao: number
        }
        ComputedFields: never
        Insert: {
          campos?: NonNullable<Json>
          conteudo_html: string
          contratada?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          signatario_contratada?: NonNullable<Json>
          template_id: string
          versao: number
        }
        Update: {
          campos?: NonNullable<Json>
          conteudo_html?: string
          contratada?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          signatario_contratada?: NonNullable<Json>
          template_id?: string
          versao?: number
        }
        Relationships: [
          {
            foreignKeyName: "contrato_template_versoes_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "contrato_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_templates: {
        Row: {
          arquivo_nome: string | null
          arquivo_url: string | null
          ativo: boolean | null
          campos: NonNullable<Json>
          categoria: string | null
          conteudo_html: string
          contratada: NonNullable<Json>
          created_at: string
          created_by: string
          descricao: string | null
          fluxo_versao: number
          id: string
          lembrete_dias: number[]
          logo_url: string | null
          prazo_assinatura_dias: number
          signatario_contratada: NonNullable<Json>
          slug: string | null
          tipo_template: string | null
          titulo: string
          updated_at: string
          variaveis_disponiveis: Json | null
          versao: number
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          arquivo_url?: string | null
          ativo?: boolean | null
          campos?: NonNullable<Json>
          categoria?: string | null
          conteudo_html: string
          contratada?: NonNullable<Json>
          created_at?: string
          created_by: string
          descricao?: string | null
          fluxo_versao?: number
          id?: string
          lembrete_dias?: number[]
          logo_url?: string | null
          prazo_assinatura_dias?: number
          signatario_contratada?: NonNullable<Json>
          slug?: string | null
          tipo_template?: string | null
          titulo: string
          updated_at?: string
          variaveis_disponiveis?: Json | null
          versao?: number
        }
        Update: {
          arquivo_nome?: string | null
          arquivo_url?: string | null
          ativo?: boolean | null
          campos?: NonNullable<Json>
          categoria?: string | null
          conteudo_html?: string
          contratada?: NonNullable<Json>
          created_at?: string
          created_by?: string
          descricao?: string | null
          fluxo_versao?: number
          id?: string
          lembrete_dias?: number[]
          logo_url?: string | null
          prazo_assinatura_dias?: number
          signatario_contratada?: NonNullable<Json>
          slug?: string | null
          tipo_template?: string | null
          titulo?: string
          updated_at?: string
          variaveis_disponiveis?: Json | null
          versao?: number
        }
        Relationships: []
      }
      contratos: {
        Row: {
          arquivado: boolean
          arquivo_pdf_nome: string | null
          arquivo_pdf_path: string | null
          arquivo_pdf_url: string | null
          auto_envio_email_assinatura: boolean
          campos_assinatura: NonNullable<Json>
          cancelado_em: string | null
          cancelado_por: string | null
          carimbo_tempo_em: string | null
          concluido_em: string | null
          conteudo_html: string
          contratada_assinatura_automatica: boolean
          contratada_documento: string | null
          contratada_email: string | null
          contratada_endereco: string | null
          contratada_manual_mode: boolean
          contratada_nome: string | null
          contratada_papel: string | null
          contratada_representante: string | null
          contratada_telefone: string | null
          contratada_tipo_pessoa: string | null
          contratado_cnpj: string | null
          contratado_email: string | null
          contratado_nome: string | null
          contratante_cnpj: string | null
          contratante_cpf: string | null
          contratante_email: string | null
          contratante_nome: string | null
          contratante_papel: string | null
          contratante_telefone: string | null
          corretora_id: string | null
          corretora_nome_manual: string | null
          cotacao_id: string | null
          created_at: string
          created_by: string
          data_fim: string | null
          data_inicio: string | null
          enviado_em: string | null
          expira_em: string | null
          fluxo_versao: number
          guardar_ate: string | null
          hash_final: string | null
          hash_original: string | null
          id: string
          lacre_alertado_em: string | null
          lacre_em: string | null
          lacre_erro: string | null
          lacre_status: string | null
          lacre_tentativas: number
          lembrete_ativo: boolean
          lembrete_dias: number[]
          link_expires_at: string | null
          link_token: string | null
          motivo_cancelamento: string | null
          motivo_recusa: string | null
          numero: string
          pdf_final_path: string | null
          pdf_original_path: string | null
          pdf_url: string | null
          recusado_em: string | null
          status: string
          template_id: string | null
          template_versao: number | null
          titulo: string
          trust_codigo: string | null
          trust_documento_id: string | null
          ultima_assinatura_em: string | null
          updated_at: string
          valor_contrato: number | null
          variaveis_preenchidas: Json | null
        }
        ComputedFields: never
        Insert: {
          arquivado?: boolean
          arquivo_pdf_nome?: string | null
          arquivo_pdf_path?: string | null
          arquivo_pdf_url?: string | null
          auto_envio_email_assinatura?: boolean
          campos_assinatura?: NonNullable<Json>
          cancelado_em?: string | null
          cancelado_por?: string | null
          carimbo_tempo_em?: string | null
          concluido_em?: string | null
          conteudo_html: string
          contratada_assinatura_automatica?: boolean
          contratada_documento?: string | null
          contratada_email?: string | null
          contratada_endereco?: string | null
          contratada_manual_mode?: boolean
          contratada_nome?: string | null
          contratada_papel?: string | null
          contratada_representante?: string | null
          contratada_telefone?: string | null
          contratada_tipo_pessoa?: string | null
          contratado_cnpj?: string | null
          contratado_email?: string | null
          contratado_nome?: string | null
          contratante_cnpj?: string | null
          contratante_cpf?: string | null
          contratante_email?: string | null
          contratante_nome?: string | null
          contratante_papel?: string | null
          contratante_telefone?: string | null
          corretora_id?: string | null
          corretora_nome_manual?: string | null
          cotacao_id?: string | null
          created_at?: string
          created_by: string
          data_fim?: string | null
          data_inicio?: string | null
          enviado_em?: string | null
          expira_em?: string | null
          fluxo_versao?: number
          guardar_ate?: string | null
          hash_final?: string | null
          hash_original?: string | null
          id?: string
          lacre_alertado_em?: string | null
          lacre_em?: string | null
          lacre_erro?: string | null
          lacre_status?: string | null
          lacre_tentativas?: number
          lembrete_ativo?: boolean
          lembrete_dias?: number[]
          link_expires_at?: string | null
          link_token?: string | null
          motivo_cancelamento?: string | null
          motivo_recusa?: string | null
          numero: string
          pdf_final_path?: string | null
          pdf_original_path?: string | null
          pdf_url?: string | null
          recusado_em?: string | null
          status?: string
          template_id?: string | null
          template_versao?: number | null
          titulo: string
          trust_codigo?: string | null
          trust_documento_id?: string | null
          ultima_assinatura_em?: string | null
          updated_at?: string
          valor_contrato?: number | null
          variaveis_preenchidas?: Json | null
        }
        Update: {
          arquivado?: boolean
          arquivo_pdf_nome?: string | null
          arquivo_pdf_path?: string | null
          arquivo_pdf_url?: string | null
          auto_envio_email_assinatura?: boolean
          campos_assinatura?: NonNullable<Json>
          cancelado_em?: string | null
          cancelado_por?: string | null
          carimbo_tempo_em?: string | null
          concluido_em?: string | null
          conteudo_html?: string
          contratada_assinatura_automatica?: boolean
          contratada_documento?: string | null
          contratada_email?: string | null
          contratada_endereco?: string | null
          contratada_manual_mode?: boolean
          contratada_nome?: string | null
          contratada_papel?: string | null
          contratada_representante?: string | null
          contratada_telefone?: string | null
          contratada_tipo_pessoa?: string | null
          contratado_cnpj?: string | null
          contratado_email?: string | null
          contratado_nome?: string | null
          contratante_cnpj?: string | null
          contratante_cpf?: string | null
          contratante_email?: string | null
          contratante_nome?: string | null
          contratante_papel?: string | null
          contratante_telefone?: string | null
          corretora_id?: string | null
          corretora_nome_manual?: string | null
          cotacao_id?: string | null
          created_at?: string
          created_by?: string
          data_fim?: string | null
          data_inicio?: string | null
          enviado_em?: string | null
          expira_em?: string | null
          fluxo_versao?: number
          guardar_ate?: string | null
          hash_final?: string | null
          hash_original?: string | null
          id?: string
          lacre_alertado_em?: string | null
          lacre_em?: string | null
          lacre_erro?: string | null
          lacre_status?: string | null
          lacre_tentativas?: number
          lembrete_ativo?: boolean
          lembrete_dias?: number[]
          link_expires_at?: string | null
          link_token?: string | null
          motivo_cancelamento?: string | null
          motivo_recusa?: string | null
          numero?: string
          pdf_final_path?: string | null
          pdf_original_path?: string | null
          pdf_url?: string | null
          recusado_em?: string | null
          status?: string
          template_id?: string | null
          template_versao?: number | null
          titulo?: string
          trust_codigo?: string | null
          trust_documento_id?: string | null
          ultima_assinatura_em?: string | null
          updated_at?: string
          valor_contrato?: number | null
          variaveis_preenchidas?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "contratos_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_cotacao_id_fkey"
            columns: ["cotacao_id"]
            isOneToOne: false
            referencedRelation: "comercial_cotacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "contrato_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_trust_documento_id_fkey"
            columns: ["trust_documento_id"]
            isOneToOne: false
            referencedRelation: "trust_documentos"
            referencedColumns: ["id"]
          },
        ]
      }
      corretora_seguranca_config: {
        Row: {
          corretora_id: string
          created_at: string
          metodo: string
          palavra_chave_atualizada_em: string | null
          palavra_chave_hash: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          corretora_id: string
          created_at?: string
          metodo?: string
          palavra_chave_atualizada_em?: string | null
          palavra_chave_hash?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          corretora_id?: string
          created_at?: string
          metodo?: string
          palavra_chave_atualizada_em?: string | null
          palavra_chave_hash?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "corretora_seguranca_config_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: true
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      corretora_usuarios: {
        Row: {
          acesso_exclusivo_pid: boolean | null
          acesso_ouvidoria: boolean | null
          ativo: boolean | null
          corretora_id: string
          created_at: string | null
          email: string
          id: string
          menu_position: string
          modulos_bi: string[] | null
          ouvidoria_pode_editar: boolean | null
          profile_id: string | null
          senha_hash: string
          totp_configurado: boolean | null
          totp_secret: string | null
          ultimo_acesso: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          acesso_exclusivo_pid?: boolean | null
          acesso_ouvidoria?: boolean | null
          ativo?: boolean | null
          corretora_id: string
          created_at?: string | null
          email: string
          id?: string
          menu_position?: string
          modulos_bi?: string[] | null
          ouvidoria_pode_editar?: boolean | null
          profile_id?: string | null
          senha_hash: string
          totp_configurado?: boolean | null
          totp_secret?: string | null
          ultimo_acesso?: string | null
          updated_at?: string | null
        }
        Update: {
          acesso_exclusivo_pid?: boolean | null
          acesso_ouvidoria?: boolean | null
          ativo?: boolean | null
          corretora_id?: string
          created_at?: string | null
          email?: string
          id?: string
          menu_position?: string
          modulos_bi?: string[] | null
          ouvidoria_pode_editar?: boolean | null
          profile_id?: string | null
          senha_hash?: string
          totp_configurado?: boolean | null
          totp_secret?: string | null
          ultimo_acesso?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "corretora_usuarios_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "corretora_usuarios_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      corretoras: {
        Row: {
          cep: string | null
          cidade: string | null
          cnpj: string | null
          created_at: string
          created_by: string | null
          email: string | null
          endereco: string | null
          estado: string | null
          id: string
          logo_collapsed_url: string | null
          logo_expanded_url: string | null
          logo_relatorio_url: string | null
          logo_url: string | null
          nome: string
          observacoes: string | null
          og_descricao: string | null
          og_imagem_url: string | null
          og_titulo: string | null
          responsavel: string | null
          slug: string | null
          susep: string | null
          telefone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cep?: string | null
          cidade?: string | null
          cnpj?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          endereco?: string | null
          estado?: string | null
          id?: string
          logo_collapsed_url?: string | null
          logo_expanded_url?: string | null
          logo_relatorio_url?: string | null
          logo_url?: string | null
          nome: string
          observacoes?: string | null
          og_descricao?: string | null
          og_imagem_url?: string | null
          og_titulo?: string | null
          responsavel?: string | null
          slug?: string | null
          susep?: string | null
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          cep?: string | null
          cidade?: string | null
          cnpj?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          endereco?: string | null
          estado?: string | null
          id?: string
          logo_collapsed_url?: string | null
          logo_expanded_url?: string | null
          logo_relatorio_url?: string | null
          logo_url?: string | null
          nome?: string
          observacoes?: string | null
          og_descricao?: string | null
          og_imagem_url?: string | null
          og_titulo?: string | null
          responsavel?: string | null
          slug?: string | null
          susep?: string | null
          telefone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      corretoras_exclusao_fila: {
        Row: {
          atualizado_em: string | null
          corretora_id: string
          erro: string | null
          linhas_apagadas: number
          nome: string | null
          solicitado_em: string
          solicitado_por: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string | null
          corretora_id: string
          erro?: string | null
          linhas_apagadas?: number
          nome?: string | null
          solicitado_em?: string
          solicitado_por?: string | null
        }
        Update: {
          atualizado_em?: string | null
          corretora_id?: string
          erro?: string | null
          linhas_apagadas?: number
          nome?: string | null
          solicitado_em?: string
          solicitado_por?: string | null
        }
        Relationships: []
      }
      detran_mg_credenciais: {
        Row: {
          ativo: boolean
          corretora_id: string
          created_at: string
          gov_br_cpf: string
          gov_br_senha_secret_id: string | null
          id: string
          senha_configurada: boolean | null
          session_atualizada_em: string | null
          session_state_json: Json | null
          ultima_consulta_em: string | null
          ultima_consulta_status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          corretora_id: string
          created_at?: string
          gov_br_cpf: string
          gov_br_senha_secret_id?: string | null
          id?: string
          senha_configurada?: never
          session_atualizada_em?: string | null
          session_state_json?: Json | null
          ultima_consulta_em?: string | null
          ultima_consulta_status?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          corretora_id?: string
          created_at?: string
          gov_br_cpf?: string
          gov_br_senha_secret_id?: string | null
          id?: string
          senha_configurada?: never
          session_atualizada_em?: string | null
          session_state_json?: Json | null
          ultima_consulta_em?: string | null
          ultima_consulta_status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "detran_mg_credenciais_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: true
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      detran_mg_execucoes: {
        Row: {
          chassi: string | null
          corretora_id: string
          cpf_consulta: string | null
          created_at: string
          erro: string | null
          finalizado_at: string | null
          github_run_id: string | null
          github_run_url: string | null
          id: string
          placa: string
          renavam: string | null
          resultado_json: Json | null
          status: string
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          chassi?: string | null
          corretora_id: string
          cpf_consulta?: string | null
          created_at?: string
          erro?: string | null
          finalizado_at?: string | null
          github_run_id?: string | null
          github_run_url?: string | null
          id?: string
          placa: string
          renavam?: string | null
          resultado_json?: Json | null
          status?: string
          usuario_id?: string | null
        }
        Update: {
          chassi?: string | null
          corretora_id?: string
          cpf_consulta?: string | null
          created_at?: string
          erro?: string | null
          finalizado_at?: string | null
          github_run_id?: string | null
          github_run_url?: string | null
          id?: string
          placa?: string
          renavam?: string | null
          resultado_json?: Json | null
          status?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "detran_mg_execucoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      device_approval_requests: {
        Row: {
          assinatura: string | null
          corretora_id: string | null
          device_info: string | null
          email: string
          exigir_ip: boolean
          fingerprint: string | null
          id: string
          ip_address: string | null
          ip_aprovado: string | null
          profile_id: string | null
          requested_at: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
          ultimo_uso_em: string | null
        }
        ComputedFields: never
        Insert: {
          assinatura?: string | null
          corretora_id?: string | null
          device_info?: string | null
          email: string
          exigir_ip?: boolean
          fingerprint?: string | null
          id?: string
          ip_address?: string | null
          ip_aprovado?: string | null
          profile_id?: string | null
          requested_at?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          ultimo_uso_em?: string | null
        }
        Update: {
          assinatura?: string | null
          corretora_id?: string | null
          device_info?: string | null
          email?: string
          exigir_ip?: boolean
          fingerprint?: string | null
          id?: string
          ip_address?: string | null
          ip_aprovado?: string | null
          profile_id?: string | null
          requested_at?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          ultimo_uso_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "device_approval_requests_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      dispositivos_ponto: {
        Row: {
          apelido: string | null
          aprovado_em: string | null
          aprovado_por: string | null
          assinatura: string | null
          created_at: string
          exigir_ip: boolean
          fingerprint: string
          funcionario_id: string
          id: string
          ip: string | null
          ip_aprovado: string | null
          navegador: string | null
          observacao: string | null
          plataforma: string | null
          status: string
          ultimo_uso_em: string | null
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          apelido?: string | null
          aprovado_em?: string | null
          aprovado_por?: string | null
          assinatura?: string | null
          created_at?: string
          exigir_ip?: boolean
          fingerprint: string
          funcionario_id: string
          id?: string
          ip?: string | null
          ip_aprovado?: string | null
          navegador?: string | null
          observacao?: string | null
          plataforma?: string | null
          status?: string
          ultimo_uso_em?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          apelido?: string | null
          aprovado_em?: string | null
          aprovado_por?: string | null
          assinatura?: string | null
          created_at?: string
          exigir_ip?: boolean
          fingerprint?: string
          funcionario_id?: string
          id?: string
          ip?: string | null
          ip_aprovado?: string | null
          navegador?: string | null
          observacao?: string | null
          plataforma?: string | null
          status?: string
          ultimo_uso_em?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dispositivos_ponto_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos: {
        Row: {
          arquivo_nome: string
          arquivo_tamanho: number | null
          arquivo_url: string
          created_at: string
          criado_por: string
          descricao: string | null
          id: string
          tipo_arquivo: string | null
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivo_nome: string
          arquivo_tamanho?: number | null
          arquivo_url: string
          created_at?: string
          criado_por: string
          descricao?: string | null
          id?: string
          tipo_arquivo?: string | null
          titulo: string
          updated_at?: string
        }
        Update: {
          arquivo_nome?: string
          arquivo_tamanho?: number | null
          arquivo_url?: string
          created_at?: string
          criado_por?: string
          descricao?: string | null
          id?: string
          tipo_arquivo?: string | null
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_auto_config: {
        Row: {
          created_at: string | null
          enabled: boolean | null
          id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          enabled?: boolean | null
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          enabled?: boolean | null
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      email_config: {
        Row: {
          created_at: string | null
          from_email: string
          from_name: string
          id: string
          smtp_host: string
          smtp_password: string
          smtp_port: number
          smtp_user: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          from_email: string
          from_name: string
          id?: string
          smtp_host: string
          smtp_password: string
          smtp_port?: number
          smtp_user: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          from_email?: string
          from_name?: string
          id?: string
          smtp_host?: string
          smtp_password?: string
          smtp_port?: number
          smtp_user?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      email_historico: {
        Row: {
          assunto: string
          atendimento_id: string | null
          contrato_assinatura_id: string | null
          contrato_id: string | null
          corpo: string
          created_at: string | null
          destinatario: string
          enviado_em: string | null
          enviado_por: string | null
          erro_mensagem: string | null
          id: string
          origem: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          assunto: string
          atendimento_id?: string | null
          contrato_assinatura_id?: string | null
          contrato_id?: string | null
          corpo: string
          created_at?: string | null
          destinatario: string
          enviado_em?: string | null
          enviado_por?: string | null
          erro_mensagem?: string | null
          id?: string
          origem?: string | null
          status?: string
        }
        Update: {
          assunto?: string
          atendimento_id?: string | null
          contrato_assinatura_id?: string | null
          contrato_id?: string | null
          corpo?: string
          created_at?: string | null
          destinatario?: string
          enviado_em?: string | null
          enviado_por?: string | null
          erro_mensagem?: string | null
          id?: string
          origem?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_historico_atendimento_id_fkey"
            columns: ["atendimento_id"]
            isOneToOne: false
            referencedRelation: "atendimentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_historico_contrato_assinatura_id_fkey"
            columns: ["contrato_assinatura_id"]
            isOneToOne: false
            referencedRelation: "contrato_assinaturas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_historico_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
        ]
      }
      email_queue: {
        Row: {
          agendado_para: string | null
          assunto: string
          atendimento_id: string | null
          corpo: string
          created_at: string | null
          destinatario: string
          enviado_em: string | null
          erro_mensagem: string | null
          id: string
          max_tentativas: number | null
          prioridade: number | null
          status: string
          tentativas: number | null
          tipo: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          agendado_para?: string | null
          assunto: string
          atendimento_id?: string | null
          corpo: string
          created_at?: string | null
          destinatario: string
          enviado_em?: string | null
          erro_mensagem?: string | null
          id?: string
          max_tentativas?: number | null
          prioridade?: number | null
          status?: string
          tentativas?: number | null
          tipo: string
          updated_at?: string | null
        }
        Update: {
          agendado_para?: string | null
          assunto?: string
          atendimento_id?: string | null
          corpo?: string
          created_at?: string | null
          destinatario?: string
          enviado_em?: string | null
          erro_mensagem?: string | null
          id?: string
          max_tentativas?: number | null
          prioridade?: number | null
          status?: string
          tentativas?: number | null
          tipo?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      email_rate_limits: {
        Row: {
          created_at: string | null
          emails_sent: number | null
          id: string
          limite_diario: number | null
          periodo_inicio: string | null
          provider: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          emails_sent?: number | null
          id?: string
          limite_diario?: number | null
          periodo_inicio?: string | null
          provider: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          emails_sent?: number | null
          id?: string
          limite_diario?: number | null
          periodo_inicio?: string | null
          provider?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          assunto: string
          ativo: boolean | null
          categoria: string | null
          corpo: string
          created_at: string | null
          destinatarios_tipo: string | null
          frequencia: string | null
          id: string
          nome: string
          proxima_execucao: string | null
          status: string[] | null
          tipo: string | null
          ultima_execucao: string | null
          updated_at: string | null
          user_id: string
          variaveis_extras: Json | null
        }
        ComputedFields: never
        Insert: {
          assunto: string
          ativo?: boolean | null
          categoria?: string | null
          corpo: string
          created_at?: string | null
          destinatarios_tipo?: string | null
          frequencia?: string | null
          id?: string
          nome: string
          proxima_execucao?: string | null
          status?: string[] | null
          tipo?: string | null
          ultima_execucao?: string | null
          updated_at?: string | null
          user_id: string
          variaveis_extras?: Json | null
        }
        Update: {
          assunto?: string
          ativo?: boolean | null
          categoria?: string | null
          corpo?: string
          created_at?: string | null
          destinatarios_tipo?: string | null
          frequencia?: string | null
          id?: string
          nome?: string
          proxima_execucao?: string | null
          status?: string[] | null
          tipo?: string | null
          ultima_execucao?: string | null
          updated_at?: string | null
          user_id?: string
          variaveis_extras?: Json | null
        }
        Relationships: []
      }
      equipe_lideres: {
        Row: {
          created_at: string | null
          equipe_id: string
          id: string
          lider_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          equipe_id: string
          id?: string
          lider_id: string
        }
        Update: {
          created_at?: string | null
          equipe_id?: string
          id?: string
          lider_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipe_lideres_equipe_id_fkey"
            columns: ["equipe_id"]
            isOneToOne: false
            referencedRelation: "equipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipe_lideres_lider_id_fkey"
            columns: ["lider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      equipes: {
        Row: {
          created_at: string
          descricao: string | null
          id: string
          lider_id: string | null
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao?: string | null
          id?: string
          lider_id?: string | null
          nome: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          id?: string
          lider_id?: string | null
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipes_lider_id_fkey"
            columns: ["lider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      estudo_base_dashboard_cache: {
        Row: {
          cache_key: string
          computed_at: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          computed_at?: string
          payload: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          computed_at?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      estudo_base_importacoes: {
        Row: {
          ativo: boolean | null
          corretora_id: string | null
          created_at: string
          id: string
          nome_arquivo: string
          total_registros: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          corretora_id?: string | null
          created_at?: string
          id?: string
          nome_arquivo: string
          total_registros?: number | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean | null
          corretora_id?: string | null
          created_at?: string
          id?: string
          nome_arquivo?: string
          total_registros?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "estudo_base_importacoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      estudo_base_registros: {
        Row: {
          alerta_usuario: string | null
          alienacao: string | null
          ano_fabricacao: number | null
          ano_modelo: number | null
          bairro: string | null
          boleto_fisico: string | null
          categoria: string | null
          chassi: string | null
          cidade_veiculo: string | null
          combustivel: string | null
          cooperativa: string | null
          cor: string | null
          cota: string | null
          created_at: string
          data_contrato: string | null
          data_ultimo_evento: string | null
          estado: string | null
          estado_civil: string | null
          garagem: string | null
          id: string
          idade_associado: number | null
          importacao_id: string
          logradouro: string | null
          modelo: string | null
          montadora: string | null
          motivo_evento: string | null
          num_passageiros: number | null
          placa: string | null
          pontos: number | null
          profissao: string | null
          qtde_evento: number | null
          regional: string | null
          sexo: string | null
          situacao_spc: string | null
          situacao_veiculo: string | null
          spa: string | null
          tipo_veiculo: string | null
          valor_fipe: number | null
          valor_protegido: number | null
          vencimento: number | null
          voluntario: string | null
        }
        ComputedFields: never
        Insert: {
          alerta_usuario?: string | null
          alienacao?: string | null
          ano_fabricacao?: number | null
          ano_modelo?: number | null
          bairro?: string | null
          boleto_fisico?: string | null
          categoria?: string | null
          chassi?: string | null
          cidade_veiculo?: string | null
          combustivel?: string | null
          cooperativa?: string | null
          cor?: string | null
          cota?: string | null
          created_at?: string
          data_contrato?: string | null
          data_ultimo_evento?: string | null
          estado?: string | null
          estado_civil?: string | null
          garagem?: string | null
          id?: string
          idade_associado?: number | null
          importacao_id: string
          logradouro?: string | null
          modelo?: string | null
          montadora?: string | null
          motivo_evento?: string | null
          num_passageiros?: number | null
          placa?: string | null
          pontos?: number | null
          profissao?: string | null
          qtde_evento?: number | null
          regional?: string | null
          sexo?: string | null
          situacao_spc?: string | null
          situacao_veiculo?: string | null
          spa?: string | null
          tipo_veiculo?: string | null
          valor_fipe?: number | null
          valor_protegido?: number | null
          vencimento?: number | null
          voluntario?: string | null
        }
        Update: {
          alerta_usuario?: string | null
          alienacao?: string | null
          ano_fabricacao?: number | null
          ano_modelo?: number | null
          bairro?: string | null
          boleto_fisico?: string | null
          categoria?: string | null
          chassi?: string | null
          cidade_veiculo?: string | null
          combustivel?: string | null
          cooperativa?: string | null
          cor?: string | null
          cota?: string | null
          created_at?: string
          data_contrato?: string | null
          data_ultimo_evento?: string | null
          estado?: string | null
          estado_civil?: string | null
          garagem?: string | null
          id?: string
          idade_associado?: number | null
          importacao_id?: string
          logradouro?: string | null
          modelo?: string | null
          montadora?: string | null
          motivo_evento?: string | null
          num_passageiros?: number | null
          placa?: string | null
          pontos?: number | null
          profissao?: string | null
          qtde_evento?: number | null
          regional?: string | null
          sexo?: string | null
          situacao_spc?: string | null
          situacao_veiculo?: string | null
          spa?: string | null
          tipo_veiculo?: string | null
          valor_fipe?: number | null
          valor_protegido?: number | null
          vencimento?: number | null
          voluntario?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "estudo_base_registros_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "estudo_base_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      estudo_base_situacoes: {
        Row: {
          codigo: string
          corretora_id: string
          descricao: string
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          corretora_id: string
          descricao: string
          total?: number
          updated_at?: string
        }
        Update: {
          codigo?: string
          corretora_id?: string
          descricao?: string
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "estudo_base_situacoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      eventos: {
        Row: {
          cor: string | null
          created_at: string | null
          data_fim: string
          data_inicio: string
          descricao: string | null
          google_event_id: string | null
          id: string
          lembrete_minutos: number[] | null
          local: string | null
          tipo: string | null
          titulo: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cor?: string | null
          created_at?: string | null
          data_fim: string
          data_inicio: string
          descricao?: string | null
          google_event_id?: string | null
          id?: string
          lembrete_minutos?: number[] | null
          local?: string | null
          tipo?: string | null
          titulo: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          cor?: string | null
          created_at?: string | null
          data_fim?: string
          data_inicio?: string
          descricao?: string | null
          google_event_id?: string | null
          id?: string
          lembrete_minutos?: number[] | null
          local?: string | null
          tipo?: string | null
          titulo?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      fechamentos_ponto: {
        Row: {
          ano: number
          assinado_em: string | null
          assinatura_funcionario_url: string | null
          atrasos: number | null
          created_at: string
          dias_atestado: number | null
          dias_trabalhados: number | null
          dias_uteis: number | null
          documento_url: string | null
          fechado_em: string | null
          fechado_por: string | null
          funcionario_id: string
          horas_esperadas: number | null
          horas_trabalhadas: number | null
          id: string
          ip_assinatura: string | null
          mes: number
          observacoes: string | null
          saldo_horas: number | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ano: number
          assinado_em?: string | null
          assinatura_funcionario_url?: string | null
          atrasos?: number | null
          created_at?: string
          dias_atestado?: number | null
          dias_trabalhados?: number | null
          dias_uteis?: number | null
          documento_url?: string | null
          fechado_em?: string | null
          fechado_por?: string | null
          funcionario_id: string
          horas_esperadas?: number | null
          horas_trabalhadas?: number | null
          id?: string
          ip_assinatura?: string | null
          mes: number
          observacoes?: string | null
          saldo_horas?: number | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          ano?: number
          assinado_em?: string | null
          assinatura_funcionario_url?: string | null
          atrasos?: number | null
          created_at?: string
          dias_atestado?: number | null
          dias_trabalhados?: number | null
          dias_uteis?: number | null
          documento_url?: string | null
          fechado_em?: string | null
          fechado_por?: string | null
          funcionario_id?: string
          horas_esperadas?: number | null
          horas_trabalhadas?: number | null
          id?: string
          ip_assinatura?: string | null
          mes?: number
          observacoes?: string | null
          saldo_horas?: number | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fechamentos_ponto_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      feriados: {
        Row: {
          created_at: string
          data: string
          descricao: string
          id: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          descricao: string
          id?: string
          tipo?: string
        }
        Update: {
          created_at?: string
          data?: string
          descricao?: string
          id?: string
          tipo?: string
        }
        Relationships: []
      }
      fluxos: {
        Row: {
          ativo: boolean
          cor: string | null
          created_at: string
          descricao: string | null
          gera_proximo_automatico: boolean
          id: string
          nome: string
          ordem: number
          proximo_fluxo_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string | null
          created_at?: string
          descricao?: string | null
          gera_proximo_automatico?: boolean
          id?: string
          nome: string
          ordem?: number
          proximo_fluxo_id?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cor?: string | null
          created_at?: string
          descricao?: string | null
          gera_proximo_automatico?: boolean
          id?: string
          nome?: string
          ordem?: number
          proximo_fluxo_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fluxos_proximo_fluxo_id_fkey"
            columns: ["proximo_fluxo_id"]
            isOneToOne: false
            referencedRelation: "fluxos"
            referencedColumns: ["id"]
          },
        ]
      }
      formulario_perguntas: {
        Row: {
          created_at: string
          descricao: string | null
          enunciado: string
          formulario_id: string
          id: string
          obrigatorio: boolean
          opcoes: NonNullable<Json>
          ordem: number
          tipo: string
          validacao: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao?: string | null
          enunciado: string
          formulario_id: string
          id?: string
          obrigatorio?: boolean
          opcoes?: NonNullable<Json>
          ordem?: number
          tipo: string
          validacao?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          descricao?: string | null
          enunciado?: string
          formulario_id?: string
          id?: string
          obrigatorio?: boolean
          opcoes?: NonNullable<Json>
          ordem?: number
          tipo?: string
          validacao?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "formulario_perguntas_formulario_id_fkey"
            columns: ["formulario_id"]
            isOneToOne: false
            referencedRelation: "formularios"
            referencedColumns: ["id"]
          },
        ]
      }
      formulario_respostas: {
        Row: {
          dados: NonNullable<Json>
          enviado_em: string
          formulario_id: string
          id: string
          ip: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          dados?: NonNullable<Json>
          enviado_em?: string
          formulario_id: string
          id?: string
          ip?: string | null
          user_agent?: string | null
        }
        Update: {
          dados?: NonNullable<Json>
          enviado_em?: string
          formulario_id?: string
          id?: string
          ip?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "formulario_respostas_formulario_id_fkey"
            columns: ["formulario_id"]
            isOneToOne: false
            referencedRelation: "formularios"
            referencedColumns: ["id"]
          },
        ]
      }
      formularios: {
        Row: {
          config: NonNullable<Json>
          cor_tema: string | null
          corretora_id: string | null
          created_at: string
          criado_por: string | null
          descricao: string | null
          estilo: string
          id: string
          logo_url: string | null
          numero: string | null
          slug: string
          status: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          cor_tema?: string | null
          corretora_id?: string | null
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          estilo?: string
          id?: string
          logo_url?: string | null
          numero?: string | null
          slug: string
          status?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          cor_tema?: string | null
          corretora_id?: string | null
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          estilo?: string
          id?: string
          logo_url?: string | null
          numero?: string | null
          slug?: string
          status?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "formularios_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      funcionario_feedback_notas: {
        Row: {
          ano: number
          created_at: string
          created_by: string | null
          funcionario_id: string
          id: string
          mes: number
          observacoes: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          ano: number
          created_at?: string
          created_by?: string | null
          funcionario_id: string
          id?: string
          mes: number
          observacoes?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ano?: number
          created_at?: string
          created_by?: string | null
          funcionario_id?: string
          id?: string
          mes?: number
          observacoes?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "funcionario_feedback_notas_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      funcionarios: {
        Row: {
          ativo: boolean | null
          bate_ponto: boolean
          carga_horaria_semanal: number | null
          cargo: string | null
          corretora_id: string | null
          cpf: string | null
          created_at: string
          created_by: string
          dados_bancarios: Json | null
          data_admissao: string | null
          data_demissao: string | null
          departamento: string | null
          documentos_urls: Json | null
          email: string | null
          endereco: Json | null
          foto_url: string | null
          horario_almoco_fim: string | null
          horario_almoco_inicio: string | null
          horario_entrada: string | null
          horario_saida: string | null
          id: string
          nome: string
          profile_id: string | null
          salario: number | null
          telefone: string | null
          tipo_contrato: string | null
          tolerancia_atraso_minutos: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          bate_ponto?: boolean
          carga_horaria_semanal?: number | null
          cargo?: string | null
          corretora_id?: string | null
          cpf?: string | null
          created_at?: string
          created_by: string
          dados_bancarios?: Json | null
          data_admissao?: string | null
          data_demissao?: string | null
          departamento?: string | null
          documentos_urls?: Json | null
          email?: string | null
          endereco?: Json | null
          foto_url?: string | null
          horario_almoco_fim?: string | null
          horario_almoco_inicio?: string | null
          horario_entrada?: string | null
          horario_saida?: string | null
          id?: string
          nome: string
          profile_id?: string | null
          salario?: number | null
          telefone?: string | null
          tipo_contrato?: string | null
          tolerancia_atraso_minutos?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean | null
          bate_ponto?: boolean
          carga_horaria_semanal?: number | null
          cargo?: string | null
          corretora_id?: string | null
          cpf?: string | null
          created_at?: string
          created_by?: string
          dados_bancarios?: Json | null
          data_admissao?: string | null
          data_demissao?: string | null
          departamento?: string | null
          documentos_urls?: Json | null
          email?: string | null
          endereco?: Json | null
          foto_url?: string | null
          horario_almoco_fim?: string | null
          horario_almoco_inicio?: string | null
          horario_entrada?: string | null
          horario_saida?: string | null
          id?: string
          nome?: string
          profile_id?: string | null
          salario?: number | null
          telefone?: string | null
          tipo_contrato?: string | null
          tolerancia_atraso_minutos?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "funcionarios_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funcionarios_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gestao_associacao_fluxos: {
        Row: {
          ativo: boolean
          cor: string
          corretora_id: string
          created_at: string
          descricao: string | null
          id: string
          nome: string
          ordem: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string
          corretora_id: string
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
          ordem?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cor?: string
          corretora_id?: string
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
          ordem?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gestao_associacao_fluxos_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      gestao_associacao_status_config: {
        Row: {
          ativo: boolean
          cor: string
          corretora_id: string | null
          created_at: string
          fluxo_id: string | null
          id: string
          nome: string
          ordem: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string
          corretora_id?: string | null
          created_at?: string
          fluxo_id?: string | null
          id?: string
          nome: string
          ordem?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cor?: string
          corretora_id?: string | null
          created_at?: string
          fluxo_id?: string | null
          id?: string
          nome?: string
          ordem?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gestao_associacao_status_config_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gestao_associacao_status_config_fluxo_id_fkey"
            columns: ["fluxo_id"]
            isOneToOne: false
            referencedRelation: "gestao_associacao_fluxos"
            referencedColumns: ["id"]
          },
        ]
      }
      google_calendar_integrations: {
        Row: {
          access_token: string
          ativo: boolean
          connected_at: string
          created_at: string
          google_email: string | null
          id: string
          label: string | null
          last_sync_at: string | null
          refresh_token: string
          token_expires_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          ativo?: boolean
          connected_at?: string
          created_at?: string
          google_email?: string | null
          id?: string
          label?: string | null
          last_sync_at?: string | null
          refresh_token: string
          token_expires_at: string
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string
          ativo?: boolean
          connected_at?: string
          created_at?: string
          google_email?: string | null
          id?: string
          label?: string | null
          last_sync_at?: string | null
          refresh_token?: string
          token_expires_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      hinova_credenciais: {
        Row: {
          api_base_url: string | null
          api_hora_agendada: string
          api_intervalo_horas: number
          api_token: string | null
          ativo_cobranca: boolean | null
          ativo_eventos: boolean | null
          ativo_mgf: boolean | null
          corretora_id: string
          created_at: string
          dias_agendados: number[] | null
          git_fallback_ativo: boolean
          hinova_codigo_cliente: string | null
          hinova_pass: string
          hinova_url: string
          hinova_user: string
          hora_agendada: string | null
          horarios_sync: number[]
          id: string
          layout_cobranca: string | null
          layout_eventos: string | null
          layout_mgf: string | null
          session_cookies: string | null
          session_cookies_updated_at: string | null
          updated_at: string
          url_cobranca: string | null
          url_eventos: string | null
          url_mgf: string | null
          usar_api: boolean
        }
        ComputedFields: never
        Insert: {
          api_base_url?: string | null
          api_hora_agendada?: string
          api_intervalo_horas?: number
          api_token?: string | null
          ativo_cobranca?: boolean | null
          ativo_eventos?: boolean | null
          ativo_mgf?: boolean | null
          corretora_id: string
          created_at?: string
          dias_agendados?: number[] | null
          git_fallback_ativo?: boolean
          hinova_codigo_cliente?: string | null
          hinova_pass?: string
          hinova_url?: string
          hinova_user?: string
          hora_agendada?: string | null
          horarios_sync?: number[]
          id?: string
          layout_cobranca?: string | null
          layout_eventos?: string | null
          layout_mgf?: string | null
          session_cookies?: string | null
          session_cookies_updated_at?: string | null
          updated_at?: string
          url_cobranca?: string | null
          url_eventos?: string | null
          url_mgf?: string | null
          usar_api?: boolean
        }
        Update: {
          api_base_url?: string | null
          api_hora_agendada?: string
          api_intervalo_horas?: number
          api_token?: string | null
          ativo_cobranca?: boolean | null
          ativo_eventos?: boolean | null
          ativo_mgf?: boolean | null
          corretora_id?: string
          created_at?: string
          dias_agendados?: number[] | null
          git_fallback_ativo?: boolean
          hinova_codigo_cliente?: string | null
          hinova_pass?: string
          hinova_url?: string
          hinova_user?: string
          hora_agendada?: string | null
          horarios_sync?: number[]
          id?: string
          layout_cobranca?: string | null
          layout_eventos?: string | null
          layout_mgf?: string | null
          session_cookies?: string | null
          session_cookies_updated_at?: string | null
          updated_at?: string
          url_cobranca?: string | null
          url_eventos?: string | null
          url_mgf?: string | null
          usar_api?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "hinova_credenciais_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: true
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      hinova_lookups: {
        Row: {
          codigo: string
          corretora_id: string
          descricao: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          corretora_id: string
          descricao: string
          tipo: string
          updated_at?: string
        }
        Update: {
          codigo?: string
          corretora_id?: string
          descricao?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hinova_lookups_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      hinova_veiculos_map: {
        Row: {
          codigo_associado: string | null
          codigo_cooperativa: string | null
          codigo_regional: string | null
          codigo_veiculo: string
          corretora_id: string
          modelo: string | null
          nome_associado: string | null
          placa: string | null
          tipo: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          codigo_associado?: string | null
          codigo_cooperativa?: string | null
          codigo_regional?: string | null
          codigo_veiculo: string
          corretora_id: string
          modelo?: string | null
          nome_associado?: string | null
          placa?: string | null
          tipo?: string | null
          updated_at?: string
        }
        Update: {
          codigo_associado?: string | null
          codigo_cooperativa?: string | null
          codigo_regional?: string | null
          codigo_veiculo?: string
          corretora_id?: string
          modelo?: string | null
          nome_associado?: string | null
          placa?: string | null
          tipo?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hinova_veiculos_map_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      integracao_sync_log: {
        Row: {
          corretora_id: string
          created_at: string
          detalhe: Json | null
          id: string
          mensagem: string | null
          modulo: string
          sucesso: boolean
          total: number | null
        }
        ComputedFields: never
        Insert: {
          corretora_id: string
          created_at?: string
          detalhe?: Json | null
          id?: string
          mensagem?: string | null
          modulo: string
          sucesso: boolean
          total?: number | null
        }
        Update: {
          corretora_id?: string
          created_at?: string
          detalhe?: Json | null
          id?: string
          mensagem?: string | null
          modulo?: string
          sucesso?: boolean
          total?: number | null
        }
        Relationships: []
      }
      jornada_config: {
        Row: {
          created_at: string
          exigir_aprovacao_dispositivo: boolean
          exigir_ip_dispositivo: boolean
          horario_entrada_padrao: string
          horario_saida_almoco_padrao: string
          horario_saida_padrao: string
          horario_volta_almoco_padrao: string
          id: string
          lembretes_automaticos_ativos: boolean
          mensagem_entrada: string
          mensagem_saida: string
          mensagem_saida_almoco: string
          mensagem_volta_almoco: string
          tolerancia_atraso_minutos: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exigir_aprovacao_dispositivo?: boolean
          exigir_ip_dispositivo?: boolean
          horario_entrada_padrao?: string
          horario_saida_almoco_padrao?: string
          horario_saida_padrao?: string
          horario_volta_almoco_padrao?: string
          id?: string
          lembretes_automaticos_ativos?: boolean
          mensagem_entrada?: string
          mensagem_saida?: string
          mensagem_saida_almoco?: string
          mensagem_volta_almoco?: string
          tolerancia_atraso_minutos?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          exigir_aprovacao_dispositivo?: boolean
          exigir_ip_dispositivo?: boolean
          horario_entrada_padrao?: string
          horario_saida_almoco_padrao?: string
          horario_saida_padrao?: string
          horario_volta_almoco_padrao?: string
          id?: string
          lembretes_automaticos_ativos?: boolean
          mensagem_entrada?: string
          mensagem_saida?: string
          mensagem_saida_almoco?: string
          mensagem_volta_almoco?: string
          tolerancia_atraso_minutos?: number
          updated_at?: string
        }
        Relationships: []
      }
      justificativas_ausencia: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          created_at: string
          created_by: string
          data_fim: string
          data_inicio: string
          documento_url: string | null
          funcionario_id: string
          id: string
          motivo: string | null
          status: string | null
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          created_at?: string
          created_by: string
          data_fim: string
          data_inicio: string
          documento_url?: string | null
          funcionario_id: string
          id?: string
          motivo?: string | null
          status?: string | null
          tipo: string
          updated_at?: string
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          created_at?: string
          created_by?: string
          data_fim?: string
          data_inicio?: string
          documento_url?: string | null
          funcionario_id?: string
          id?: string
          motivo?: string | null
          status?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "justificativas_ausencia_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      lancamentos_financeiros: {
        Row: {
          anexos: Json | null
          apolice_numero: string | null
          aprovado_em: string | null
          aprovado_por: string | null
          banco_agencia: string | null
          banco_codigo: string | null
          banco_conta: string | null
          banco_favorecido: string | null
          categoria: string
          centro_custo_id: string | null
          conciliado: boolean | null
          conciliado_por: string | null
          corretora_id: string | null
          created_at: string | null
          created_by: string
          data_competencia: string
          data_conciliacao: string | null
          data_lancamento: string
          data_pagamento: string | null
          data_vencimento: string | null
          descricao: string
          documento_fiscal: string | null
          documento_url: string | null
          forma_pagamento: string | null
          id: string
          moeda: string
          motivo_rejeicao: string | null
          numero_lancamento: string
          observacoes: string | null
          rejeitado_em: string | null
          rejeitado_por: string | null
          sinistro_id: string | null
          status: string
          subcategoria: string | null
          tipo_lancamento: string
          updated_at: string | null
          updated_by: string | null
          valor_bruto: number
          valor_desconto: number | null
          valor_liquido: number
        }
        ComputedFields: never
        Insert: {
          anexos?: Json | null
          apolice_numero?: string | null
          aprovado_em?: string | null
          aprovado_por?: string | null
          banco_agencia?: string | null
          banco_codigo?: string | null
          banco_conta?: string | null
          banco_favorecido?: string | null
          categoria: string
          centro_custo_id?: string | null
          conciliado?: boolean | null
          conciliado_por?: string | null
          corretora_id?: string | null
          created_at?: string | null
          created_by: string
          data_competencia: string
          data_conciliacao?: string | null
          data_lancamento?: string
          data_pagamento?: string | null
          data_vencimento?: string | null
          descricao: string
          documento_fiscal?: string | null
          documento_url?: string | null
          forma_pagamento?: string | null
          id?: string
          moeda?: string
          motivo_rejeicao?: string | null
          numero_lancamento: string
          observacoes?: string | null
          rejeitado_em?: string | null
          rejeitado_por?: string | null
          sinistro_id?: string | null
          status?: string
          subcategoria?: string | null
          tipo_lancamento: string
          updated_at?: string | null
          updated_by?: string | null
          valor_bruto: number
          valor_desconto?: number | null
          valor_liquido: number
        }
        Update: {
          anexos?: Json | null
          apolice_numero?: string | null
          aprovado_em?: string | null
          aprovado_por?: string | null
          banco_agencia?: string | null
          banco_codigo?: string | null
          banco_conta?: string | null
          banco_favorecido?: string | null
          categoria?: string
          centro_custo_id?: string | null
          conciliado?: boolean | null
          conciliado_por?: string | null
          corretora_id?: string | null
          created_at?: string | null
          created_by?: string
          data_competencia?: string
          data_conciliacao?: string | null
          data_lancamento?: string
          data_pagamento?: string | null
          data_vencimento?: string | null
          descricao?: string
          documento_fiscal?: string | null
          documento_url?: string | null
          forma_pagamento?: string | null
          id?: string
          moeda?: string
          motivo_rejeicao?: string | null
          numero_lancamento?: string
          observacoes?: string | null
          rejeitado_em?: string | null
          rejeitado_por?: string | null
          sinistro_id?: string | null
          status?: string
          subcategoria?: string | null
          tipo_lancamento?: string
          updated_at?: string | null
          updated_by?: string | null
          valor_bruto?: number
          valor_desconto?: number | null
          valor_liquido?: number
        }
        Relationships: [
          {
            foreignKeyName: "lancamentos_financeiros_aprovado_por_fkey"
            columns: ["aprovado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_financeiros_centro_custo_id_fkey"
            columns: ["centro_custo_id"]
            isOneToOne: false
            referencedRelation: "centros_custo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_financeiros_conciliado_por_fkey"
            columns: ["conciliado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_financeiros_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_financeiros_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_financeiros_rejeitado_por_fkey"
            columns: ["rejeitado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_financeiros_sinistro_id_fkey"
            columns: ["sinistro_id"]
            isOneToOne: false
            referencedRelation: "atendimentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_financeiros_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lancamentos_financeiros_historico: {
        Row: {
          acao: string
          campo_alterado: string | null
          created_at: string
          dados_completos: Json | null
          id: string
          ip_address: string | null
          lancamento_id: string | null
          user_id: string
          user_nome: string
          valor_anterior: string | null
          valor_novo: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          campo_alterado?: string | null
          created_at?: string
          dados_completos?: Json | null
          id?: string
          ip_address?: string | null
          lancamento_id?: string | null
          user_id: string
          user_nome: string
          valor_anterior?: string | null
          valor_novo?: string | null
        }
        Update: {
          acao?: string
          campo_alterado?: string | null
          created_at?: string
          dados_completos?: Json | null
          id?: string
          ip_address?: string | null
          lancamento_id?: string | null
          user_id?: string
          user_nome?: string
          valor_anterior?: string | null
          valor_novo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lancamentos_financeiros_historico_lancamento_id_fkey"
            columns: ["lancamento_id"]
            isOneToOne: false
            referencedRelation: "lancamentos_financeiros"
            referencedColumns: ["id"]
          },
        ]
      }
      lembretes_disparados: {
        Row: {
          created_at: string | null
          disparado_em: string | null
          evento_id: string
          id: string
          user_id: string
          visualizado: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          disparado_em?: string | null
          evento_id: string
          id?: string
          user_id: string
          visualizado?: boolean | null
        }
        Update: {
          created_at?: string | null
          disparado_em?: string | null
          evento_id?: string
          id?: string
          user_id?: string
          visualizado?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "lembretes_disparados_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      link_bio_itens: {
        Row: {
          ativo: boolean
          cliques: number
          created_at: string
          id: string
          ordem: number
          pagina_id: string
          rotulo: string
          tipo: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cliques?: number
          created_at?: string
          id?: string
          ordem?: number
          pagina_id: string
          rotulo: string
          tipo?: string
          updated_at?: string
          url: string
        }
        Update: {
          ativo?: boolean
          cliques?: number
          created_at?: string
          id?: string
          ordem?: number
          pagina_id?: string
          rotulo?: string
          tipo?: string
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "link_bio_itens_pagina_id_fkey"
            columns: ["pagina_id"]
            isOneToOne: false
            referencedRelation: "link_bio_paginas"
            referencedColumns: ["id"]
          },
        ]
      }
      link_bio_paginas: {
        Row: {
          ativo: boolean
          avatar_url: string | null
          corretora_id: string | null
          created_at: string
          created_by: string | null
          id: string
          slug: string
          subtitulo: string | null
          tema: NonNullable<Json>
          titulo: string
          updated_at: string
          verificado: boolean
          visitas: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          avatar_url?: string | null
          corretora_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          slug: string
          subtitulo?: string | null
          tema?: NonNullable<Json>
          titulo: string
          updated_at?: string
          verificado?: boolean
          visitas?: number
        }
        Update: {
          ativo?: boolean
          avatar_url?: string | null
          corretora_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          slug?: string
          subtitulo?: string | null
          tema?: NonNullable<Json>
          titulo?: string
          updated_at?: string
          verificado?: boolean
          visitas?: number
        }
        Relationships: [
          {
            foreignKeyName: "link_bio_paginas_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      links_uteis: {
        Row: {
          categoria: string | null
          created_at: string
          criado_por: string
          descricao: string | null
          id: string
          titulo: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          created_at?: string
          criado_por: string
          descricao?: string | null
          id?: string
          titulo: string
          updated_at?: string
          url: string
        }
        Update: {
          categoria?: string | null
          created_at?: string
          criado_por?: string
          descricao?: string | null
          id?: string
          titulo?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      meeting_invites: {
        Row: {
          created_at: string
          criado_por: string
          email_convidado: string | null
          expires_at: string
          id: string
          invite_token: string
          nome_convidado: string | null
          room_id: string
          usado: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criado_por: string
          email_convidado?: string | null
          expires_at?: string
          id?: string
          invite_token?: string
          nome_convidado?: string | null
          room_id: string
          usado?: boolean
        }
        Update: {
          created_at?: string
          criado_por?: string
          email_convidado?: string | null
          expires_at?: string
          id?: string
          invite_token?: string
          nome_convidado?: string | null
          room_id?: string
          usado?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "meeting_invites_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "meeting_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_messages: {
        Row: {
          created_at: string | null
          id: string
          message: string
          room_id: string
          sender_id: string
          sender_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          message: string
          room_id: string
          sender_id: string
          sender_name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string
          room_id?: string
          sender_id?: string
          sender_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "meeting_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_notifications: {
        Row: {
          created_at: string | null
          destinatario: string
          enviado_em: string | null
          erro: string | null
          id: string
          nome_destinatario: string | null
          room_id: string
          status: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          destinatario: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          nome_destinatario?: string | null
          room_id: string
          status?: string | null
          tipo: string
        }
        Update: {
          created_at?: string | null
          destinatario?: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          nome_destinatario?: string | null
          room_id?: string
          status?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_notifications_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "meeting_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_participants: {
        Row: {
          created_at: string
          display_name: string
          id: string
          identity: string
          invite_id: string | null
          is_host: boolean
          joined_at: string | null
          left_at: string | null
          room_id: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          identity: string
          invite_id?: string | null
          is_host?: boolean
          joined_at?: string | null
          left_at?: string | null
          room_id: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          identity?: string
          invite_id?: string | null
          is_host?: boolean
          joined_at?: string | null
          left_at?: string | null
          room_id?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meeting_participants_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "meeting_invites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meeting_participants_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "meeting_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_rooms: {
        Row: {
          agendado_para: string | null
          convidados: Json | null
          created_at: string
          descricao: string | null
          duracao_minutos: number | null
          finalizado_em: string | null
          host_id: string
          id: string
          livekit_room_name: string
          max_participantes: number
          nome: string
          status: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agendado_para?: string | null
          convidados?: Json | null
          created_at?: string
          descricao?: string | null
          duracao_minutos?: number | null
          finalizado_em?: string | null
          host_id: string
          id?: string
          livekit_room_name: string
          max_participantes?: number
          nome: string
          status?: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          agendado_para?: string | null
          convidados?: Json | null
          created_at?: string
          descricao?: string | null
          duracao_minutos?: number | null
          finalizado_em?: string | null
          host_id?: string
          id?: string
          livekit_room_name?: string
          max_participantes?: number
          nome?: string
          status?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: []
      }
      meeting_rsvp: {
        Row: {
          created_at: string
          email: string
          id: string
          nome: string | null
          respondido_em: string | null
          resposta: string | null
          room_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          nome?: string | null
          respondido_em?: string | null
          resposta?: string | null
          room_id: string
          token?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nome?: string | null
          respondido_em?: string | null
          resposta?: string | null
          room_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_rsvp_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "meeting_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      mensagens: {
        Row: {
          anexos: Json | null
          assunto: string
          created_at: string
          destinatario_id: string
          em_resposta_a: string | null
          id: string
          lida: boolean
          mensagem: string
          remetente_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anexos?: Json | null
          assunto: string
          created_at?: string
          destinatario_id: string
          em_resposta_a?: string | null
          id?: string
          lida?: boolean
          mensagem: string
          remetente_id: string
          updated_at?: string
        }
        Update: {
          anexos?: Json | null
          assunto?: string
          created_at?: string
          destinatario_id?: string
          em_resposta_a?: string | null
          id?: string
          lida?: boolean
          mensagem?: string
          remetente_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensagens_em_resposta_a_fkey"
            columns: ["em_resposta_a"]
            isOneToOne: false
            referencedRelation: "mensagens"
            referencedColumns: ["id"]
          },
        ]
      }
      mercado_fontes: {
        Row: {
          ativo: boolean
          categoria: string
          dias: number | null
          hosts: string[] | null
          id: string
          nome: string
          palavras: string[] | null
          ultima_coleta_em: string | null
          ultimo_erro: string | null
          ultimo_status: string | null
          ultimos_itens: number | null
          ultimos_novos: number | null
          url: string
          usa_resumo: boolean
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          categoria: string
          dias?: number | null
          hosts?: string[] | null
          id?: string
          nome: string
          palavras?: string[] | null
          ultima_coleta_em?: string | null
          ultimo_erro?: string | null
          ultimo_status?: string | null
          ultimos_itens?: number | null
          ultimos_novos?: number | null
          url: string
          usa_resumo?: boolean
        }
        Update: {
          ativo?: boolean
          categoria?: string
          dias?: number | null
          hosts?: string[] | null
          id?: string
          nome?: string
          palavras?: string[] | null
          ultima_coleta_em?: string | null
          ultimo_erro?: string | null
          ultimo_status?: string | null
          ultimos_itens?: number | null
          ultimos_novos?: number | null
          url?: string
          usa_resumo?: boolean
        }
        Relationships: []
      }
      mercado_noticias: {
        Row: {
          categoria: string
          chave: string
          coletado_em: string
          fonte_id: string | null
          id: string
          link: string
          link_req_id: number | null
          link_tentativas: number
          oculto: boolean
          origem: string | null
          origem_host: string | null
          publicado_em: string
          resumo: string | null
          titulo: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          chave: string
          coletado_em?: string
          fonte_id?: string | null
          id?: string
          link: string
          link_req_id?: number | null
          link_tentativas?: number
          oculto?: boolean
          origem?: string | null
          origem_host?: string | null
          publicado_em: string
          resumo?: string | null
          titulo: string
        }
        Update: {
          categoria?: string
          chave?: string
          coletado_em?: string
          fonte_id?: string | null
          id?: string
          link?: string
          link_req_id?: number | null
          link_tentativas?: number
          oculto?: boolean
          origem?: string | null
          origem_host?: string | null
          publicado_em?: string
          resumo?: string | null
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "mercado_noticias_fonte_id_fkey"
            columns: ["fonte_id"]
            isOneToOne: false
            referencedRelation: "mercado_fontes"
            referencedColumns: ["id"]
          },
        ]
      }
      mercado_radar_coletas: {
        Row: {
          criado_em: string
          fonte_id: string
          id: number
          processado_em: string | null
          request_id: number
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          fonte_id: string
          id?: number
          processado_em?: string | null
          request_id: number
        }
        Update: {
          criado_em?: string
          fonte_id?: string
          id?: number
          processado_em?: string | null
          request_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "mercado_radar_coletas_fonte_id_fkey"
            columns: ["fonte_id"]
            isOneToOne: false
            referencedRelation: "mercado_fontes"
            referencedColumns: ["id"]
          },
        ]
      }
      mercado_radar_config: {
        Row: {
          contexto: string[]
          dias: number
          excluir: string[]
          fracas: string[]
          id: number
          palavras: string[]
        }
        ComputedFields: never
        Insert: {
          contexto?: string[]
          dias?: number
          excluir?: string[]
          fracas?: string[]
          id?: number
          palavras: string[]
        }
        Update: {
          contexto?: string[]
          dias?: number
          excluir?: string[]
          fracas?: string[]
          id?: number
          palavras?: string[]
        }
        Relationships: []
      }
      mgf_automacao_config: {
        Row: {
          ativo: boolean
          corretora_id: string
          created_at: string
          filtro_centros_custo: Json | null
          hinova_codigo_cliente: string | null
          hinova_pass: string
          hinova_url: string
          hinova_user: string
          hora_agendada: string | null
          id: string
          layout_relatorio: string | null
          ultima_execucao: string | null
          ultima_origem: string | null
          ultimo_erro: string | null
          ultimo_status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          corretora_id: string
          created_at?: string
          filtro_centros_custo?: Json | null
          hinova_codigo_cliente?: string | null
          hinova_pass?: string
          hinova_url?: string
          hinova_user?: string
          hora_agendada?: string | null
          id?: string
          layout_relatorio?: string | null
          ultima_execucao?: string | null
          ultima_origem?: string | null
          ultimo_erro?: string | null
          ultimo_status?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          corretora_id?: string
          created_at?: string
          filtro_centros_custo?: Json | null
          hinova_codigo_cliente?: string | null
          hinova_pass?: string
          hinova_url?: string
          hinova_user?: string
          hora_agendada?: string | null
          id?: string
          layout_relatorio?: string | null
          ultima_execucao?: string | null
          ultima_origem?: string | null
          ultimo_erro?: string | null
          ultimo_status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mgf_automacao_config_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: true
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      mgf_automacao_execucoes: {
        Row: {
          bytes_baixados: number | null
          bytes_total: number | null
          config_id: string
          corretora_id: string
          created_at: string
          duracao_segundos: number | null
          erro: string | null
          etapa_atual: string | null
          filtros_aplicados: Json | null
          finalizado_at: string | null
          github_run_id: string | null
          github_run_url: string | null
          id: string
          iniciado_por: string | null
          mensagem: string | null
          nome_arquivo: string | null
          progresso_download: number | null
          progresso_importacao: number | null
          proxima_tentativa_at: string | null
          registros_processados: number | null
          registros_total: number | null
          retry_count: number | null
          status: string
          tipo_disparo: string | null
        }
        ComputedFields: never
        Insert: {
          bytes_baixados?: number | null
          bytes_total?: number | null
          config_id: string
          corretora_id: string
          created_at?: string
          duracao_segundos?: number | null
          erro?: string | null
          etapa_atual?: string | null
          filtros_aplicados?: Json | null
          finalizado_at?: string | null
          github_run_id?: string | null
          github_run_url?: string | null
          id?: string
          iniciado_por?: string | null
          mensagem?: string | null
          nome_arquivo?: string | null
          progresso_download?: number | null
          progresso_importacao?: number | null
          proxima_tentativa_at?: string | null
          registros_processados?: number | null
          registros_total?: number | null
          retry_count?: number | null
          status?: string
          tipo_disparo?: string | null
        }
        Update: {
          bytes_baixados?: number | null
          bytes_total?: number | null
          config_id?: string
          corretora_id?: string
          created_at?: string
          duracao_segundos?: number | null
          erro?: string | null
          etapa_atual?: string | null
          filtros_aplicados?: Json | null
          finalizado_at?: string | null
          github_run_id?: string | null
          github_run_url?: string | null
          id?: string
          iniciado_por?: string | null
          mensagem?: string | null
          nome_arquivo?: string | null
          progresso_download?: number | null
          progresso_importacao?: number | null
          proxima_tentativa_at?: string | null
          registros_processados?: number | null
          registros_total?: number | null
          retry_count?: number | null
          status?: string
          tipo_disparo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mgf_automacao_execucoes_config_id_fkey"
            columns: ["config_id"]
            isOneToOne: false
            referencedRelation: "mgf_automacao_config"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mgf_automacao_execucoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      mgf_dados: {
        Row: {
          associado: string | null
          categoria_veiculo: string | null
          centro_custo: string | null
          classificacao: string | null
          classificacao_veiculo: string | null
          cnpj_fornecedor: string | null
          controle_interno: string | null
          cooperativa: string | null
          cpf_cnpj_cliente: string | null
          created_at: string
          custo: number | null
          dados_extras: Json | null
          data_cadastro: string | null
          data_evento: string | null
          data_nota_fiscal: string | null
          data_pagamento: string | null
          data_vencimento: string | null
          data_vencimento_original: string | null
          descricao: string | null
          forma_pagamento: string | null
          fornecedor: string | null
          id: string
          importacao_id: string
          impostos: number | null
          juros: number | null
          mes_referente: string | null
          modelo_veiculo: string | null
          motivo_evento: string | null
          multa: number | null
          nome_fantasia_fornecedor: string | null
          nota_fiscal: string | null
          operacao: string | null
          placa: string | null
          placa_terceiro_evento: string | null
          protocolo_evento: string | null
          quantidade_parcela: number | null
          regional: string | null
          regional_evento: string | null
          situacao: string | null
          situacao_pagamento: string | null
          status: string | null
          sub_operacao: string | null
          terceiro_evento: string | null
          tipo_evento: string | null
          tipo_veiculo: string | null
          valor: number | null
          valor_pagamento: number | null
          valor_total_lancamento: number | null
          veiculo_evento: string | null
          veiculo_lancamento: string | null
          voluntario: string | null
        }
        ComputedFields: never
        Insert: {
          associado?: string | null
          categoria_veiculo?: string | null
          centro_custo?: string | null
          classificacao?: string | null
          classificacao_veiculo?: string | null
          cnpj_fornecedor?: string | null
          controle_interno?: string | null
          cooperativa?: string | null
          cpf_cnpj_cliente?: string | null
          created_at?: string
          custo?: number | null
          dados_extras?: Json | null
          data_cadastro?: string | null
          data_evento?: string | null
          data_nota_fiscal?: string | null
          data_pagamento?: string | null
          data_vencimento?: string | null
          data_vencimento_original?: string | null
          descricao?: string | null
          forma_pagamento?: string | null
          fornecedor?: string | null
          id?: string
          importacao_id: string
          impostos?: number | null
          juros?: number | null
          mes_referente?: string | null
          modelo_veiculo?: string | null
          motivo_evento?: string | null
          multa?: number | null
          nome_fantasia_fornecedor?: string | null
          nota_fiscal?: string | null
          operacao?: string | null
          placa?: string | null
          placa_terceiro_evento?: string | null
          protocolo_evento?: string | null
          quantidade_parcela?: number | null
          regional?: string | null
          regional_evento?: string | null
          situacao?: string | null
          situacao_pagamento?: string | null
          status?: string | null
          sub_operacao?: string | null
          terceiro_evento?: string | null
          tipo_evento?: string | null
          tipo_veiculo?: string | null
          valor?: number | null
          valor_pagamento?: number | null
          valor_total_lancamento?: number | null
          veiculo_evento?: string | null
          veiculo_lancamento?: string | null
          voluntario?: string | null
        }
        Update: {
          associado?: string | null
          categoria_veiculo?: string | null
          centro_custo?: string | null
          classificacao?: string | null
          classificacao_veiculo?: string | null
          cnpj_fornecedor?: string | null
          controle_interno?: string | null
          cooperativa?: string | null
          cpf_cnpj_cliente?: string | null
          created_at?: string
          custo?: number | null
          dados_extras?: Json | null
          data_cadastro?: string | null
          data_evento?: string | null
          data_nota_fiscal?: string | null
          data_pagamento?: string | null
          data_vencimento?: string | null
          data_vencimento_original?: string | null
          descricao?: string | null
          forma_pagamento?: string | null
          fornecedor?: string | null
          id?: string
          importacao_id?: string
          impostos?: number | null
          juros?: number | null
          mes_referente?: string | null
          modelo_veiculo?: string | null
          motivo_evento?: string | null
          multa?: number | null
          nome_fantasia_fornecedor?: string | null
          nota_fiscal?: string | null
          operacao?: string | null
          placa?: string | null
          placa_terceiro_evento?: string | null
          protocolo_evento?: string | null
          quantidade_parcela?: number | null
          regional?: string | null
          regional_evento?: string | null
          situacao?: string | null
          situacao_pagamento?: string | null
          status?: string | null
          sub_operacao?: string | null
          terceiro_evento?: string | null
          tipo_evento?: string | null
          tipo_veiculo?: string | null
          valor?: number | null
          valor_pagamento?: number | null
          valor_total_lancamento?: number | null
          veiculo_evento?: string | null
          veiculo_lancamento?: string | null
          voluntario?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mgf_dados_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "mgf_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      mgf_dashboard_cache: {
        Row: {
          cache_key: string
          computed_at: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          computed_at?: string
          payload: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          computed_at?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      mgf_importacoes: {
        Row: {
          ativo: boolean | null
          colunas_detectadas: Json | null
          corretora_id: string | null
          created_at: string
          id: string
          nome_arquivo: string
          total_registros: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          colunas_detectadas?: Json | null
          corretora_id?: string | null
          created_at?: string
          id?: string
          nome_arquivo: string
          total_registros?: number | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean | null
          colunas_detectadas?: Json | null
          corretora_id?: string | null
          created_at?: string
          id?: string
          nome_arquivo?: string
          total_registros?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mgf_importacoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      modulos_desabilitados: {
        Row: {
          desabilitado_em: string
          desabilitado_por: string | null
          id: string
          modulo_id: string
        }
        ComputedFields: never
        Insert: {
          desabilitado_em?: string
          desabilitado_por?: string | null
          id?: string
          modulo_id: string
        }
        Update: {
          desabilitado_em?: string
          desabilitado_por?: string | null
          id?: string
          modulo_id?: string
        }
        Relationships: []
      }
      notas_fiscais: {
        Row: {
          aliquota_iss: number | null
          arquivo_url: string | null
          cancelada_em: string | null
          cancelada_por: string | null
          codigo_servico: string | null
          codigo_verificacao: string | null
          corretora_id: string | null
          created_at: string
          created_by: string
          data_competencia: string | null
          data_emissao: string
          discriminacao: string | null
          id: string
          lancamento_id: string | null
          link_pdf: string | null
          link_xml: string | null
          lote_rps: string | null
          motivo_cancelamento: string | null
          natureza_operacao: string | null
          numero: string
          numero_rps: string | null
          prestador_cep: string | null
          prestador_cidade: string | null
          prestador_cnpj: string | null
          prestador_endereco: string | null
          prestador_inscricao_municipal: string | null
          prestador_nome_fantasia: string | null
          prestador_razao_social: string | null
          prestador_uf: string | null
          protocolo_prefeitura: string | null
          serie: string | null
          status: string
          tipo: string
          tomador_cep: string | null
          tomador_cidade: string | null
          tomador_cpf_cnpj: string | null
          tomador_email: string | null
          tomador_endereco: string | null
          tomador_nome_fantasia: string | null
          tomador_razao_social: string | null
          tomador_telefone: string | null
          tomador_uf: string | null
          updated_at: string
          valor_cofins: number | null
          valor_csll: number | null
          valor_deducoes: number | null
          valor_inss: number | null
          valor_ir: number | null
          valor_iss: number | null
          valor_liquido: number
          valor_pis: number | null
          valor_servicos: number
        }
        ComputedFields: never
        Insert: {
          aliquota_iss?: number | null
          arquivo_url?: string | null
          cancelada_em?: string | null
          cancelada_por?: string | null
          codigo_servico?: string | null
          codigo_verificacao?: string | null
          corretora_id?: string | null
          created_at?: string
          created_by: string
          data_competencia?: string | null
          data_emissao?: string
          discriminacao?: string | null
          id?: string
          lancamento_id?: string | null
          link_pdf?: string | null
          link_xml?: string | null
          lote_rps?: string | null
          motivo_cancelamento?: string | null
          natureza_operacao?: string | null
          numero: string
          numero_rps?: string | null
          prestador_cep?: string | null
          prestador_cidade?: string | null
          prestador_cnpj?: string | null
          prestador_endereco?: string | null
          prestador_inscricao_municipal?: string | null
          prestador_nome_fantasia?: string | null
          prestador_razao_social?: string | null
          prestador_uf?: string | null
          protocolo_prefeitura?: string | null
          serie?: string | null
          status?: string
          tipo?: string
          tomador_cep?: string | null
          tomador_cidade?: string | null
          tomador_cpf_cnpj?: string | null
          tomador_email?: string | null
          tomador_endereco?: string | null
          tomador_nome_fantasia?: string | null
          tomador_razao_social?: string | null
          tomador_telefone?: string | null
          tomador_uf?: string | null
          updated_at?: string
          valor_cofins?: number | null
          valor_csll?: number | null
          valor_deducoes?: number | null
          valor_inss?: number | null
          valor_ir?: number | null
          valor_iss?: number | null
          valor_liquido?: number
          valor_pis?: number | null
          valor_servicos?: number
        }
        Update: {
          aliquota_iss?: number | null
          arquivo_url?: string | null
          cancelada_em?: string | null
          cancelada_por?: string | null
          codigo_servico?: string | null
          codigo_verificacao?: string | null
          corretora_id?: string | null
          created_at?: string
          created_by?: string
          data_competencia?: string | null
          data_emissao?: string
          discriminacao?: string | null
          id?: string
          lancamento_id?: string | null
          link_pdf?: string | null
          link_xml?: string | null
          lote_rps?: string | null
          motivo_cancelamento?: string | null
          natureza_operacao?: string | null
          numero?: string
          numero_rps?: string | null
          prestador_cep?: string | null
          prestador_cidade?: string | null
          prestador_cnpj?: string | null
          prestador_endereco?: string | null
          prestador_inscricao_municipal?: string | null
          prestador_nome_fantasia?: string | null
          prestador_razao_social?: string | null
          prestador_uf?: string | null
          protocolo_prefeitura?: string | null
          serie?: string | null
          status?: string
          tipo?: string
          tomador_cep?: string | null
          tomador_cidade?: string | null
          tomador_cpf_cnpj?: string | null
          tomador_email?: string | null
          tomador_endereco?: string | null
          tomador_nome_fantasia?: string | null
          tomador_razao_social?: string | null
          tomador_telefone?: string | null
          tomador_uf?: string | null
          updated_at?: string
          valor_cofins?: number | null
          valor_csll?: number | null
          valor_deducoes?: number | null
          valor_inss?: number | null
          valor_ir?: number | null
          valor_iss?: number | null
          valor_liquido?: number
          valor_pis?: number | null
          valor_servicos?: number
        }
        Relationships: [
          {
            foreignKeyName: "notas_fiscais_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notas_fiscais_lancamento_id_fkey"
            columns: ["lancamento_id"]
            isOneToOne: false
            referencedRelation: "lancamentos_financeiros"
            referencedColumns: ["id"]
          },
        ]
      }
      notas_fiscais_gestao: {
        Row: {
          arquivo_nome: string
          arquivo_tipo: string | null
          arquivo_url: string
          cliente_id: string | null
          cobranca_id: string | null
          created_at: string
          created_by: string | null
          data_emissao: string | null
          id: string
          numero: string | null
          observacoes: string | null
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          arquivo_nome: string
          arquivo_tipo?: string | null
          arquivo_url: string
          cliente_id?: string | null
          cobranca_id?: string | null
          created_at?: string
          created_by?: string | null
          data_emissao?: string | null
          id?: string
          numero?: string | null
          observacoes?: string | null
          valor?: number | null
        }
        Update: {
          arquivo_nome?: string
          arquivo_tipo?: string | null
          arquivo_url?: string
          cliente_id?: string | null
          cobranca_id?: string | null
          created_at?: string
          created_by?: string | null
          data_emissao?: string | null
          id?: string
          numero?: string | null
          observacoes?: string | null
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "notas_fiscais_gestao_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes_gestao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notas_fiscais_gestao_cobranca_id_fkey"
            columns: ["cobranca_id"]
            isOneToOne: false
            referencedRelation: "cobrancas_gestao"
            referencedColumns: ["id"]
          },
        ]
      }
      ouvidoria_checkpoints: {
        Row: {
          checkpoint_index: number
          checkpoint_label: string
          concluido: boolean | null
          concluido_em: string | null
          created_at: string | null
          etapa: string
          id: string
          registro_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          checkpoint_index: number
          checkpoint_label: string
          concluido?: boolean | null
          concluido_em?: string | null
          created_at?: string | null
          etapa: string
          id?: string
          registro_id: string
          user_id?: string | null
        }
        Update: {
          checkpoint_index?: number
          checkpoint_label?: string
          concluido?: boolean | null
          concluido_em?: string | null
          created_at?: string | null
          etapa?: string
          id?: string
          registro_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ouvidoria_checkpoints_registro_id_fkey"
            columns: ["registro_id"]
            isOneToOne: false
            referencedRelation: "ouvidoria_registros"
            referencedColumns: ["id"]
          },
        ]
      }
      ouvidoria_config: {
        Row: {
          ativo: boolean | null
          cor_botao: string | null
          cor_botao_texto: string | null
          cor_primaria: string | null
          cor_secundaria: string | null
          corretora_id: string
          created_at: string
          dominios_permitidos: string[] | null
          emails_alerta: string[] | null
          embed_token: string | null
          id: string
          sla_horas: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          cor_botao?: string | null
          cor_botao_texto?: string | null
          cor_primaria?: string | null
          cor_secundaria?: string | null
          corretora_id: string
          created_at?: string
          dominios_permitidos?: string[] | null
          emails_alerta?: string[] | null
          embed_token?: string | null
          id?: string
          sla_horas?: Json | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean | null
          cor_botao?: string | null
          cor_botao_texto?: string | null
          cor_primaria?: string | null
          cor_secundaria?: string | null
          corretora_id?: string
          created_at?: string
          dominios_permitidos?: string[] | null
          emails_alerta?: string[] | null
          embed_token?: string | null
          id?: string
          sla_horas?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ouvidoria_config_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: true
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      ouvidoria_historico: {
        Row: {
          created_at: string
          id: string
          observacao: string | null
          registro_id: string
          status_anterior: string | null
          status_novo: string
          user_id: string | null
          user_nome: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          observacao?: string | null
          registro_id: string
          status_anterior?: string | null
          status_novo: string
          user_id?: string | null
          user_nome?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          observacao?: string | null
          registro_id?: string
          status_anterior?: string | null
          status_novo?: string
          user_id?: string | null
          user_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ouvidoria_historico_registro_id_fkey"
            columns: ["registro_id"]
            isOneToOne: false
            referencedRelation: "ouvidoria_registros"
            referencedColumns: ["id"]
          },
        ]
      }
      ouvidoria_rate_limit: {
        Row: {
          corretora_id: string
          created_at: string
          id: string
          ip: string
        }
        ComputedFields: never
        Insert: {
          corretora_id: string
          created_at?: string
          id?: string
          ip: string
        }
        Update: {
          corretora_id?: string
          created_at?: string
          id?: string
          ip?: string
        }
        Relationships: [
          {
            foreignKeyName: "ouvidoria_rate_limit_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      ouvidoria_registros: {
        Row: {
          analista_id: string | null
          anexos_urls: string[] | null
          anonimo: boolean | null
          canal_retorno: string | null
          corretora_id: string
          cpf: string | null
          created_at: string
          descricao: string
          email: string
          id: string
          ip_origem: string | null
          nome: string
          observacoes_internas: string | null
          origem_reclamacao: string | null
          placa_veiculo: string | null
          possivel_motivo: string | null
          prioridade: string | null
          protocolo: string
          responsavel_id: string | null
          resposta_final: string | null
          satisfacao_nota: number | null
          setor_responsavel: string | null
          status: string
          status_changed_at: string | null
          telefone: string | null
          tipo: string
          updated_at: string
          urgencia: string | null
        }
        ComputedFields: never
        Insert: {
          analista_id?: string | null
          anexos_urls?: string[] | null
          anonimo?: boolean | null
          canal_retorno?: string | null
          corretora_id: string
          cpf?: string | null
          created_at?: string
          descricao: string
          email: string
          id?: string
          ip_origem?: string | null
          nome: string
          observacoes_internas?: string | null
          origem_reclamacao?: string | null
          placa_veiculo?: string | null
          possivel_motivo?: string | null
          prioridade?: string | null
          protocolo: string
          responsavel_id?: string | null
          resposta_final?: string | null
          satisfacao_nota?: number | null
          setor_responsavel?: string | null
          status?: string
          status_changed_at?: string | null
          telefone?: string | null
          tipo: string
          updated_at?: string
          urgencia?: string | null
        }
        Update: {
          analista_id?: string | null
          anexos_urls?: string[] | null
          anonimo?: boolean | null
          canal_retorno?: string | null
          corretora_id?: string
          cpf?: string | null
          created_at?: string
          descricao?: string
          email?: string
          id?: string
          ip_origem?: string | null
          nome?: string
          observacoes_internas?: string | null
          origem_reclamacao?: string | null
          placa_veiculo?: string | null
          possivel_motivo?: string | null
          prioridade?: string | null
          protocolo?: string
          responsavel_id?: string | null
          resposta_final?: string | null
          satisfacao_nota?: number | null
          setor_responsavel?: string | null
          status?: string
          status_changed_at?: string | null
          telefone?: string | null
          tipo?: string
          updated_at?: string
          urgencia?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ouvidoria_registros_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ouvidoria_registros_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      performance_alertas: {
        Row: {
          created_at: string
          enviado_para: NonNullable<Json>
          id: string
          meta_esperada: number
          periodo_analise: string
          responsavel_id: string
          tipo_alerta: string
          valor_atual: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enviado_para?: NonNullable<Json>
          id?: string
          meta_esperada: number
          periodo_analise: string
          responsavel_id: string
          tipo_alerta: string
          valor_atual: number
        }
        Update: {
          created_at?: string
          enviado_para?: NonNullable<Json>
          id?: string
          meta_esperada?: number
          periodo_analise?: string
          responsavel_id?: string
          tipo_alerta?: string
          valor_atual?: number
        }
        Relationships: []
      }
      performance_metas: {
        Row: {
          alertas_inadimplencia: boolean | null
          alertas_retencao: boolean | null
          alertas_sinistralidade: boolean | null
          ativo: boolean
          created_at: string
          descricao: string | null
          frequencia_verificacao: string | null
          id: string
          meta_inadimplencia_percentual: number | null
          meta_minima_atendimentos: number
          meta_retencao_percentual: number | null
          meta_sinistralidade_percentual: number | null
          meta_taxa_conclusao: number
          meta_tempo_medio_horas: number
          nome: string
          tipos_alerta_ativos: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alertas_inadimplencia?: boolean | null
          alertas_retencao?: boolean | null
          alertas_sinistralidade?: boolean | null
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          frequencia_verificacao?: string | null
          id?: string
          meta_inadimplencia_percentual?: number | null
          meta_minima_atendimentos?: number
          meta_retencao_percentual?: number | null
          meta_sinistralidade_percentual?: number | null
          meta_taxa_conclusao?: number
          meta_tempo_medio_horas?: number
          nome: string
          tipos_alerta_ativos?: string[] | null
          updated_at?: string
        }
        Update: {
          alertas_inadimplencia?: boolean | null
          alertas_retencao?: boolean | null
          alertas_sinistralidade?: boolean | null
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          frequencia_verificacao?: string | null
          id?: string
          meta_inadimplencia_percentual?: number | null
          meta_minima_atendimentos?: number
          meta_retencao_percentual?: number | null
          meta_sinistralidade_percentual?: number | null
          meta_taxa_conclusao?: number
          meta_tempo_medio_horas?: number
          nome?: string
          tipos_alerta_ativos?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      permission_change_logs: {
        Row: {
          acao: string
          authorized_by: string
          created_at: string | null
          detalhes: Json | null
          id: string
          senha_validada: boolean | null
          target_user_id: string
          tipo_permissao: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          authorized_by: string
          created_at?: string | null
          detalhes?: Json | null
          id?: string
          senha_validada?: boolean | null
          target_user_id: string
          tipo_permissao: string
          user_id: string
        }
        Update: {
          acao?: string
          authorized_by?: string
          created_at?: string | null
          detalhes?: Json | null
          id?: string
          senha_validada?: boolean | null
          target_user_id?: string
          tipo_permissao?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "permission_change_logs_authorized_by_fkey"
            columns: ["authorized_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permission_change_logs_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permission_change_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pid_audit_log: {
        Row: {
          acao: string
          corretora_id: string
          created_at: string | null
          detalhes: Json | null
          id: string
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          corretora_id: string
          created_at?: string | null
          detalhes?: Json | null
          id?: string
          usuario_id?: string | null
        }
        Update: {
          acao?: string
          corretora_id?: string
          created_at?: string | null
          detalhes?: Json | null
          id?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pid_audit_log_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      pid_derivacao_status: {
        Row: {
          complementar_em: string | null
          corretora_id: string
          resultado: Json | null
        }
        ComputedFields: never
        Insert: {
          complementar_em?: string | null
          corretora_id: string
          resultado?: Json | null
        }
        Update: {
          complementar_em?: string | null
          corretora_id?: string
          resultado?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "pid_derivacao_status_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: true
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      pid_estudo_base: {
        Row: {
          corretora_id: string
          created_at: string
          created_by: string | null
          data_referencia: string
          id: string
          protegido_caminhoes: number | null
          protegido_carretas: number | null
          protegido_especiais_importados: number | null
          protegido_geral: number | null
          protegido_motocicletas: number | null
          protegido_passeio: number | null
          protegido_taxi_app: number | null
          protegido_utilitarios_suvs_vans: number | null
          qtd_caminhoes: number | null
          qtd_carretas: number | null
          qtd_especiais_importados: number | null
          qtd_motocicletas: number | null
          qtd_passeio: number | null
          qtd_taxi_app: number | null
          qtd_utilitarios_suvs_vans: number | null
          tm_caminhoes: number | null
          tm_carretas: number | null
          tm_especiais_importados: number | null
          tm_geral: number | null
          tm_motocicletas: number | null
          tm_passeio: number | null
          tm_taxi_app: number | null
          tm_utilitarios_suvs_vans: number | null
          total_veiculos_ativos: number | null
          total_veiculos_geral: number | null
          updated_at: string
          updated_by: string | null
          valor_protegido_caminhoes: number | null
          valor_protegido_carretas: number | null
          valor_protegido_especiais_importados: number | null
          valor_protegido_geral: number | null
          valor_protegido_motocicletas: number | null
          valor_protegido_passeio: number | null
          valor_protegido_taxi_app: number | null
          valor_protegido_utilitarios_suvs_vans: number | null
        }
        ComputedFields: never
        Insert: {
          corretora_id: string
          created_at?: string
          created_by?: string | null
          data_referencia: string
          id?: string
          protegido_caminhoes?: number | null
          protegido_carretas?: number | null
          protegido_especiais_importados?: number | null
          protegido_geral?: number | null
          protegido_motocicletas?: number | null
          protegido_passeio?: number | null
          protegido_taxi_app?: number | null
          protegido_utilitarios_suvs_vans?: number | null
          qtd_caminhoes?: number | null
          qtd_carretas?: number | null
          qtd_especiais_importados?: number | null
          qtd_motocicletas?: number | null
          qtd_passeio?: number | null
          qtd_taxi_app?: number | null
          qtd_utilitarios_suvs_vans?: number | null
          tm_caminhoes?: number | null
          tm_carretas?: number | null
          tm_especiais_importados?: number | null
          tm_geral?: number | null
          tm_motocicletas?: number | null
          tm_passeio?: number | null
          tm_taxi_app?: number | null
          tm_utilitarios_suvs_vans?: number | null
          total_veiculos_ativos?: number | null
          total_veiculos_geral?: number | null
          updated_at?: string
          updated_by?: string | null
          valor_protegido_caminhoes?: number | null
          valor_protegido_carretas?: number | null
          valor_protegido_especiais_importados?: number | null
          valor_protegido_geral?: number | null
          valor_protegido_motocicletas?: number | null
          valor_protegido_passeio?: number | null
          valor_protegido_taxi_app?: number | null
          valor_protegido_utilitarios_suvs_vans?: number | null
        }
        Update: {
          corretora_id?: string
          created_at?: string
          created_by?: string | null
          data_referencia?: string
          id?: string
          protegido_caminhoes?: number | null
          protegido_carretas?: number | null
          protegido_especiais_importados?: number | null
          protegido_geral?: number | null
          protegido_motocicletas?: number | null
          protegido_passeio?: number | null
          protegido_taxi_app?: number | null
          protegido_utilitarios_suvs_vans?: number | null
          qtd_caminhoes?: number | null
          qtd_carretas?: number | null
          qtd_especiais_importados?: number | null
          qtd_motocicletas?: number | null
          qtd_passeio?: number | null
          qtd_taxi_app?: number | null
          qtd_utilitarios_suvs_vans?: number | null
          tm_caminhoes?: number | null
          tm_carretas?: number | null
          tm_especiais_importados?: number | null
          tm_geral?: number | null
          tm_motocicletas?: number | null
          tm_passeio?: number | null
          tm_taxi_app?: number | null
          tm_utilitarios_suvs_vans?: number | null
          total_veiculos_ativos?: number | null
          total_veiculos_geral?: number | null
          updated_at?: string
          updated_by?: string | null
          valor_protegido_caminhoes?: number | null
          valor_protegido_carretas?: number | null
          valor_protegido_especiais_importados?: number | null
          valor_protegido_geral?: number | null
          valor_protegido_motocicletas?: number | null
          valor_protegido_passeio?: number | null
          valor_protegido_taxi_app?: number | null
          valor_protegido_utilitarios_suvs_vans?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pid_estudo_base_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      pid_operacional: {
        Row: {
          abertura_carro_reserva: number | null
          abertura_indenizacao_integral_associado: number | null
          abertura_indenizacao_integral_terceiro: number | null
          abertura_indenizacao_parcial_associado: number | null
          abertura_indenizacao_parcial_terceiro: number | null
          abertura_total_eventos: number | null
          abertura_vidros: number | null
          acionamentos_assistencia: number | null
          ano: number
          arrecadamento_juros: number | null
          baixado_pendencia: number | null
          boletos_abertos: number | null
          boletos_cancelados: number | null
          boletos_emitidos: number | null
          boletos_liquidados: number | null
          boletos_vencidos: number | null
          cadastros_realizados: number | null
          cancelamentos: number | null
          churn: number | null
          cme_explit: number | null
          comprometimento_assistencia: number | null
          comprometimento_rastreamento: number | null
          corretora_id: string
          created_at: string
          created_by: string | null
          crescimento_liquido: number | null
          custo_assistencia: number | null
          custo_rastreamento: number | null
          custo_total_eventos: number | null
          custo_total_rateavel: number | null
          descontado_banco: number | null
          faturamento_operacional: number | null
          id: string
          inadimplentes: number | null
          indice_crescimento_bruto: number | null
          indice_dano_integral: number | null
          indice_dano_parcial: number | null
          instalacoes_rastreamento: number | null
          mes: number
          pagamento_qtd_carro_reserva: number | null
          pagamento_qtd_integral_associado: number | null
          pagamento_qtd_integral_terceiro: number | null
          pagamento_qtd_parcial_associado: number | null
          pagamento_qtd_parcial_terceiro: number | null
          pagamento_qtd_vidros: number | null
          pagamento_valor_carro_reserva: number | null
          pagamento_valor_integral_associado: number | null
          pagamento_valor_integral_terceiro: number | null
          pagamento_valor_parcial_associado: number | null
          pagamento_valor_parcial_terceiro: number | null
          pagamento_valor_vidros: number | null
          percentual_adesoes: number | null
          percentual_arrecadacao_juros: number | null
          percentual_cancelamento_boletos: number | null
          percentual_cancelamentos: number | null
          percentual_crescimento_faturamento: number | null
          percentual_crescimento_recebido: number | null
          percentual_descontado_banco: number | null
          percentual_emissao_boleto: number | null
          percentual_inadimplencia: number | null
          percentual_inadimplencia_boletos: number | null
          percentual_inadimplencia_financeira: number | null
          percentual_rateio: number | null
          placas_ativas: number | null
          rateio_periodo: number | null
          reativacao: number | null
          recebimento_operacional: number | null
          saldo_placas: number | null
          sinistralidade_financeira: number | null
          sinistralidade_geral: number | null
          ticket_medio_boleto: number | null
          ticket_medio_carro_reserva: number | null
          ticket_medio_integral: number | null
          ticket_medio_parcial: number | null
          ticket_medio_vidros: number | null
          total_associados: number | null
          total_cotas: number | null
          total_recebido: number | null
          updated_at: string
          updated_by: string | null
          valor_boletos_abertos: number | null
          valor_boletos_cancelados: number | null
          valor_boletos_vencidos: number | null
          veiculos_rastreados: number | null
        }
        ComputedFields: never
        Insert: {
          abertura_carro_reserva?: number | null
          abertura_indenizacao_integral_associado?: number | null
          abertura_indenizacao_integral_terceiro?: number | null
          abertura_indenizacao_parcial_associado?: number | null
          abertura_indenizacao_parcial_terceiro?: number | null
          abertura_total_eventos?: number | null
          abertura_vidros?: number | null
          acionamentos_assistencia?: number | null
          ano: number
          arrecadamento_juros?: number | null
          baixado_pendencia?: number | null
          boletos_abertos?: number | null
          boletos_cancelados?: number | null
          boletos_emitidos?: number | null
          boletos_liquidados?: number | null
          boletos_vencidos?: number | null
          cadastros_realizados?: number | null
          cancelamentos?: number | null
          churn?: number | null
          cme_explit?: number | null
          comprometimento_assistencia?: number | null
          comprometimento_rastreamento?: number | null
          corretora_id: string
          created_at?: string
          created_by?: string | null
          crescimento_liquido?: number | null
          custo_assistencia?: number | null
          custo_rastreamento?: number | null
          custo_total_eventos?: number | null
          custo_total_rateavel?: number | null
          descontado_banco?: number | null
          faturamento_operacional?: number | null
          id?: string
          inadimplentes?: number | null
          indice_crescimento_bruto?: number | null
          indice_dano_integral?: number | null
          indice_dano_parcial?: number | null
          instalacoes_rastreamento?: number | null
          mes: number
          pagamento_qtd_carro_reserva?: number | null
          pagamento_qtd_integral_associado?: number | null
          pagamento_qtd_integral_terceiro?: number | null
          pagamento_qtd_parcial_associado?: number | null
          pagamento_qtd_parcial_terceiro?: number | null
          pagamento_qtd_vidros?: number | null
          pagamento_valor_carro_reserva?: number | null
          pagamento_valor_integral_associado?: number | null
          pagamento_valor_integral_terceiro?: number | null
          pagamento_valor_parcial_associado?: number | null
          pagamento_valor_parcial_terceiro?: number | null
          pagamento_valor_vidros?: number | null
          percentual_adesoes?: number | null
          percentual_arrecadacao_juros?: number | null
          percentual_cancelamento_boletos?: number | null
          percentual_cancelamentos?: number | null
          percentual_crescimento_faturamento?: number | null
          percentual_crescimento_recebido?: number | null
          percentual_descontado_banco?: number | null
          percentual_emissao_boleto?: number | null
          percentual_inadimplencia?: number | null
          percentual_inadimplencia_boletos?: number | null
          percentual_inadimplencia_financeira?: number | null
          percentual_rateio?: number | null
          placas_ativas?: number | null
          rateio_periodo?: number | null
          reativacao?: number | null
          recebimento_operacional?: number | null
          saldo_placas?: number | null
          sinistralidade_financeira?: number | null
          sinistralidade_geral?: number | null
          ticket_medio_boleto?: number | null
          ticket_medio_carro_reserva?: number | null
          ticket_medio_integral?: number | null
          ticket_medio_parcial?: number | null
          ticket_medio_vidros?: number | null
          total_associados?: number | null
          total_cotas?: number | null
          total_recebido?: number | null
          updated_at?: string
          updated_by?: string | null
          valor_boletos_abertos?: number | null
          valor_boletos_cancelados?: number | null
          valor_boletos_vencidos?: number | null
          veiculos_rastreados?: number | null
        }
        Update: {
          abertura_carro_reserva?: number | null
          abertura_indenizacao_integral_associado?: number | null
          abertura_indenizacao_integral_terceiro?: number | null
          abertura_indenizacao_parcial_associado?: number | null
          abertura_indenizacao_parcial_terceiro?: number | null
          abertura_total_eventos?: number | null
          abertura_vidros?: number | null
          acionamentos_assistencia?: number | null
          ano?: number
          arrecadamento_juros?: number | null
          baixado_pendencia?: number | null
          boletos_abertos?: number | null
          boletos_cancelados?: number | null
          boletos_emitidos?: number | null
          boletos_liquidados?: number | null
          boletos_vencidos?: number | null
          cadastros_realizados?: number | null
          cancelamentos?: number | null
          churn?: number | null
          cme_explit?: number | null
          comprometimento_assistencia?: number | null
          comprometimento_rastreamento?: number | null
          corretora_id?: string
          created_at?: string
          created_by?: string | null
          crescimento_liquido?: number | null
          custo_assistencia?: number | null
          custo_rastreamento?: number | null
          custo_total_eventos?: number | null
          custo_total_rateavel?: number | null
          descontado_banco?: number | null
          faturamento_operacional?: number | null
          id?: string
          inadimplentes?: number | null
          indice_crescimento_bruto?: number | null
          indice_dano_integral?: number | null
          indice_dano_parcial?: number | null
          instalacoes_rastreamento?: number | null
          mes?: number
          pagamento_qtd_carro_reserva?: number | null
          pagamento_qtd_integral_associado?: number | null
          pagamento_qtd_integral_terceiro?: number | null
          pagamento_qtd_parcial_associado?: number | null
          pagamento_qtd_parcial_terceiro?: number | null
          pagamento_qtd_vidros?: number | null
          pagamento_valor_carro_reserva?: number | null
          pagamento_valor_integral_associado?: number | null
          pagamento_valor_integral_terceiro?: number | null
          pagamento_valor_parcial_associado?: number | null
          pagamento_valor_parcial_terceiro?: number | null
          pagamento_valor_vidros?: number | null
          percentual_adesoes?: number | null
          percentual_arrecadacao_juros?: number | null
          percentual_cancelamento_boletos?: number | null
          percentual_cancelamentos?: number | null
          percentual_crescimento_faturamento?: number | null
          percentual_crescimento_recebido?: number | null
          percentual_descontado_banco?: number | null
          percentual_emissao_boleto?: number | null
          percentual_inadimplencia?: number | null
          percentual_inadimplencia_boletos?: number | null
          percentual_inadimplencia_financeira?: number | null
          percentual_rateio?: number | null
          placas_ativas?: number | null
          rateio_periodo?: number | null
          reativacao?: number | null
          recebimento_operacional?: number | null
          saldo_placas?: number | null
          sinistralidade_financeira?: number | null
          sinistralidade_geral?: number | null
          ticket_medio_boleto?: number | null
          ticket_medio_carro_reserva?: number | null
          ticket_medio_integral?: number | null
          ticket_medio_parcial?: number | null
          ticket_medio_vidros?: number | null
          total_associados?: number | null
          total_cotas?: number | null
          total_recebido?: number | null
          updated_at?: string
          updated_by?: string | null
          valor_boletos_abertos?: number | null
          valor_boletos_cancelados?: number | null
          valor_boletos_vencidos?: number | null
          veiculos_rastreados?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pid_operacional_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      pid_placas_diario: {
        Row: {
          corretora_id: string
          created_at: string
          data: string
          id: string
          inadimplentes: number
          placas_ativas: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corretora_id: string
          created_at?: string
          data: string
          id?: string
          inadimplentes?: number
          placas_ativas?: number
          updated_at?: string
        }
        Update: {
          corretora_id?: string
          created_at?: string
          data?: string
          id?: string
          inadimplentes?: number
          placas_ativas?: number
          updated_at?: string
        }
        Relationships: []
      }
      placas_ativas_referencia: {
        Row: {
          ano: number
          corretora_id: string
          fonte: string
          mes: number
          observacao: string | null
          placas_ativas: number
          registrado_em: string
        }
        ComputedFields: never
        Insert: {
          ano: number
          corretora_id: string
          fonte?: string
          mes: number
          observacao?: string | null
          placas_ativas: number
          registrado_em?: string
        }
        Update: {
          ano?: number
          corretora_id?: string
          fonte?: string
          mes?: number
          observacao?: string | null
          placas_ativas?: number
          registrado_em?: string
        }
        Relationships: [
          {
            foreignKeyName: "placas_ativas_referencia_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          app_icon_192_url: string | null
          app_icon_512_maskable_url: string | null
          app_icon_512_url: string | null
          app_icon_apple_url: string | null
          id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          app_icon_192_url?: string | null
          app_icon_512_maskable_url?: string | null
          app_icon_512_url?: string | null
          app_icon_apple_url?: string | null
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          app_icon_192_url?: string | null
          app_icon_512_maskable_url?: string | null
          app_icon_512_url?: string | null
          app_icon_apple_url?: string | null
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      ppr_programas: {
        Row: {
          corretora_id: string
          created_at: string
          created_by: string | null
          descricao: string | null
          id: string
          nome: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corretora_id: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          status?: string
          updated_at?: string
        }
        Update: {
          corretora_id?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ppr_programas_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      ppr_tarefas: {
        Row: {
          area: string
          created_at: string
          descricao: string | null
          id: string
          observacoes: string | null
          ordem: number
          programa_id: string
          responsavel: string | null
          sprint: number
          status: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area: string
          created_at?: string
          descricao?: string | null
          id?: string
          observacoes?: string | null
          ordem?: number
          programa_id: string
          responsavel?: string | null
          sprint: number
          status?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          area?: string
          created_at?: string
          descricao?: string | null
          id?: string
          observacoes?: string | null
          ordem?: number
          programa_id?: string
          responsavel?: string | null
          sprint?: number
          status?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ppr_tarefas_programa_id_fkey"
            columns: ["programa_id"]
            isOneToOne: false
            referencedRelation: "ppr_programas"
            referencedColumns: ["id"]
          },
        ]
      }
      producao_financeira: {
        Row: {
          competencia: string
          corretora_id: string
          created_at: string | null
          criado_por_usuario_id: string | null
          id: string
          observacoes: string | null
          percentual_comissao: number | null
          premio_total: number | null
          produto: string | null
          repasse_pago: number | null
          repasse_previsto: number | null
          segurado_nome: string | null
          seguradora: string | null
          status: string | null
          tipo_origem: string
          updated_at: string | null
          valor_comissao: number | null
        }
        ComputedFields: never
        Insert: {
          competencia: string
          corretora_id: string
          created_at?: string | null
          criado_por_usuario_id?: string | null
          id?: string
          observacoes?: string | null
          percentual_comissao?: number | null
          premio_total?: number | null
          produto?: string | null
          repasse_pago?: number | null
          repasse_previsto?: number | null
          segurado_nome?: string | null
          seguradora?: string | null
          status?: string | null
          tipo_origem?: string
          updated_at?: string | null
          valor_comissao?: number | null
        }
        Update: {
          competencia?: string
          corretora_id?: string
          created_at?: string | null
          criado_por_usuario_id?: string | null
          id?: string
          observacoes?: string | null
          percentual_comissao?: number | null
          premio_total?: number | null
          produto?: string | null
          repasse_pago?: number | null
          repasse_previsto?: number | null
          segurado_nome?: string | null
          seguradora?: string | null
          status?: string | null
          tipo_origem?: string
          updated_at?: string | null
          valor_comissao?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "producao_financeira_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          administrativo_id: string | null
          ativo: boolean
          avatar_url: string | null
          cargo: string | null
          cargo_id: string | null
          cpf_cnpj: string | null
          created_at: string
          email: string
          equipe_id: string | null
          facebook: string | null
          force_password_change: boolean | null
          id: string
          instagram: string | null
          lider_id: string | null
          linkedin: string | null
          nome: string
          status: string | null
          telefone: string | null
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          administrativo_id?: string | null
          ativo?: boolean
          avatar_url?: string | null
          cargo?: string | null
          cargo_id?: string | null
          cpf_cnpj?: string | null
          created_at?: string
          email: string
          equipe_id?: string | null
          facebook?: string | null
          force_password_change?: boolean | null
          id: string
          instagram?: string | null
          lider_id?: string | null
          linkedin?: string | null
          nome: string
          status?: string | null
          telefone?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          administrativo_id?: string | null
          ativo?: boolean
          avatar_url?: string | null
          cargo?: string | null
          cargo_id?: string | null
          cpf_cnpj?: string | null
          created_at?: string
          email?: string
          equipe_id?: string | null
          facebook?: string | null
          force_password_change?: boolean | null
          id?: string
          instagram?: string | null
          lider_id?: string | null
          linkedin?: string | null
          nome?: string
          status?: string | null
          telefone?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_administrativo_id_fkey"
            columns: ["administrativo_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_cargo_id_fkey"
            columns: ["cargo_id"]
            isOneToOne: false
            referencedRelation: "cargos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_lider_id_fkey"
            columns: ["lider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_config: {
        Row: {
          ativo: boolean
          id: string
          onesignal_app_id: string | null
          onesignal_rest_api_key: string | null
          safari_web_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          id?: string
          onesignal_app_id?: string | null
          onesignal_rest_api_key?: string | null
          safari_web_id?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          id?: string
          onesignal_app_id?: string | null
          onesignal_rest_api_key?: string | null
          safari_web_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      push_envios: {
        Row: {
          created_at: string
          created_by: string | null
          destinatarios: number | null
          erro: string | null
          filtros: NonNullable<Json>
          id: string
          imagem_url: string | null
          mensagem: string
          onesignal_id: string | null
          segmento: string
          send_after: string | null
          status: string
          titulo: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          destinatarios?: number | null
          erro?: string | null
          filtros?: NonNullable<Json>
          id?: string
          imagem_url?: string | null
          mensagem: string
          onesignal_id?: string | null
          segmento?: string
          send_after?: string | null
          status?: string
          titulo: string
          url?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          destinatarios?: number | null
          erro?: string | null
          filtros?: NonNullable<Json>
          id?: string
          imagem_url?: string | null
          mensagem?: string
          onesignal_id?: string | null
          segmento?: string
          send_after?: string | null
          status?: string
          titulo?: string
          url?: string | null
        }
        Relationships: []
      }
      push_templates: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          imagem_url: string | null
          mensagem: string
          nome: string
          titulo: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          imagem_url?: string | null
          mensagem: string
          nome: string
          titulo: string
          url?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          imagem_url?: string | null
          mensagem?: string
          nome?: string
          titulo?: string
          url?: string | null
        }
        Relationships: []
      }
      radar_assinantes: {
        Row: {
          aceite_comunicacoes: boolean
          aceite_em: string | null
          aceite_ip: string | null
          aceite_texto: string | null
          aceite_user_agent: string | null
          associacao: string | null
          atualizado_em: string
          campanha_envio_id: string | null
          cancelado_em: string | null
          confirmacoes_enviadas: number
          confirmado_em: string | null
          criado_em: string
          email: string
          id: string
          nome: string | null
          origem: string | null
          status: string
          telefone: string | null
          token: string
          ultimo_envio_em: string | null
        }
        ComputedFields: never
        Insert: {
          aceite_comunicacoes?: boolean
          aceite_em?: string | null
          aceite_ip?: string | null
          aceite_texto?: string | null
          aceite_user_agent?: string | null
          associacao?: string | null
          atualizado_em?: string
          campanha_envio_id?: string | null
          cancelado_em?: string | null
          confirmacoes_enviadas?: number
          confirmado_em?: string | null
          criado_em?: string
          email: string
          id?: string
          nome?: string | null
          origem?: string | null
          status?: string
          telefone?: string | null
          token?: string
          ultimo_envio_em?: string | null
        }
        Update: {
          aceite_comunicacoes?: boolean
          aceite_em?: string | null
          aceite_ip?: string | null
          aceite_texto?: string | null
          aceite_user_agent?: string | null
          associacao?: string | null
          atualizado_em?: string
          campanha_envio_id?: string | null
          cancelado_em?: string | null
          confirmacoes_enviadas?: number
          confirmado_em?: string | null
          criado_em?: string
          email?: string
          id?: string
          nome?: string | null
          origem?: string | null
          status?: string
          telefone?: string | null
          token?: string
          ultimo_envio_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "radar_assinantes_campanha_envio_id_fkey"
            columns: ["campanha_envio_id"]
            isOneToOne: false
            referencedRelation: "radar_campanha_envios"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_campanha_envios: {
        Row: {
          aberto_em: string | null
          aberturas: number
          assinante_id: string | null
          assinou_em: string | null
          associacao: string | null
          campanha_id: string
          clicado_em: string | null
          cliques: number
          criado_em: string
          descadastrou_em: string | null
          email: string
          entregue_em: string | null
          enviado_em: string | null
          erro: string | null
          id: string
          inscreveu_em: string | null
          nome: string | null
          prospect_id: string | null
          resend_id: string | null
          status: string
          tipo: string
          ultima_atividade_em: string | null
        }
        ComputedFields: never
        Insert: {
          aberto_em?: string | null
          aberturas?: number
          assinante_id?: string | null
          assinou_em?: string | null
          associacao?: string | null
          campanha_id: string
          clicado_em?: string | null
          cliques?: number
          criado_em?: string
          descadastrou_em?: string | null
          email: string
          entregue_em?: string | null
          enviado_em?: string | null
          erro?: string | null
          id?: string
          inscreveu_em?: string | null
          nome?: string | null
          prospect_id?: string | null
          resend_id?: string | null
          status?: string
          tipo: string
          ultima_atividade_em?: string | null
        }
        Update: {
          aberto_em?: string | null
          aberturas?: number
          assinante_id?: string | null
          assinou_em?: string | null
          associacao?: string | null
          campanha_id?: string
          clicado_em?: string | null
          cliques?: number
          criado_em?: string
          descadastrou_em?: string | null
          email?: string
          entregue_em?: string | null
          enviado_em?: string | null
          erro?: string | null
          id?: string
          inscreveu_em?: string | null
          nome?: string | null
          prospect_id?: string | null
          resend_id?: string | null
          status?: string
          tipo?: string
          ultima_atividade_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "radar_campanha_envios_assinante_id_fkey"
            columns: ["assinante_id"]
            isOneToOne: false
            referencedRelation: "radar_assinantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radar_campanha_envios_campanha_id_fkey"
            columns: ["campanha_id"]
            isOneToOne: false
            referencedRelation: "radar_campanhas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radar_campanha_envios_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "radar_prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_campanha_eventos: {
        Row: {
          campanha_id: string
          criado_em: string
          dispositivo: string | null
          envio_id: string | null
          id: number
          navegador: string | null
          tipo: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          campanha_id: string
          criado_em?: string
          dispositivo?: string | null
          envio_id?: string | null
          id?: number
          navegador?: string | null
          tipo: string
          url?: string | null
        }
        Update: {
          campanha_id?: string
          criado_em?: string
          dispositivo?: string | null
          envio_id?: string | null
          id?: number
          navegador?: string | null
          tipo?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "radar_campanha_eventos_campanha_id_fkey"
            columns: ["campanha_id"]
            isOneToOne: false
            referencedRelation: "radar_campanhas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radar_campanha_eventos_envio_id_fkey"
            columns: ["envio_id"]
            isOneToOne: false
            referencedRelation: "radar_campanha_envios"
            referencedColumns: ["id"]
          },
        ]
      }
      radar_campanhas: {
        Row: {
          assinantes: number
          assunto: string
          botao_texto: string | null
          botao_url: string | null
          concluido_em: string | null
          criado_em: string
          criado_por: string | null
          destinatarios: number
          enviados: number
          erro: string | null
          falhas: number
          id: string
          limite_diario: number | null
          mensagem: string
          noticias: NonNullable<Json>
          pendentes: number
          prospects: number
          publico: string
          status: string
          titulo: string
          ultimo_lote_em: string | null
        }
        ComputedFields: never
        Insert: {
          assinantes?: number
          assunto: string
          botao_texto?: string | null
          botao_url?: string | null
          concluido_em?: string | null
          criado_em?: string
          criado_por?: string | null
          destinatarios?: number
          enviados?: number
          erro?: string | null
          falhas?: number
          id?: string
          limite_diario?: number | null
          mensagem: string
          noticias?: NonNullable<Json>
          pendentes?: number
          prospects?: number
          publico?: string
          status?: string
          titulo: string
          ultimo_lote_em?: string | null
        }
        Update: {
          assinantes?: number
          assunto?: string
          botao_texto?: string | null
          botao_url?: string | null
          concluido_em?: string | null
          criado_em?: string
          criado_por?: string | null
          destinatarios?: number
          enviados?: number
          erro?: string | null
          falhas?: number
          id?: string
          limite_diario?: number | null
          mensagem?: string
          noticias?: NonNullable<Json>
          pendentes?: number
          prospects?: number
          publico?: string
          status?: string
          titulo?: string
          ultimo_lote_em?: string | null
        }
        Relationships: []
      }
      radar_envio_config: {
        Row: {
          atualizado_em: string
          atualizado_por: string | null
          cota_diaria: number
          id: number
          reserva: number
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          atualizado_por?: string | null
          cota_diaria?: number
          id?: number
          reserva?: number
        }
        Update: {
          atualizado_em?: string
          atualizado_por?: string | null
          cota_diaria?: number
          id?: number
          reserva?: number
        }
        Relationships: []
      }
      radar_newsletter_envios: {
        Row: {
          ate: string | null
          concluido_em: string | null
          destinatarios: number
          enviados: number
          erro: string | null
          falhas: number
          id: number
          iniciado_em: string
          noticias: number
          status: string
        }
        ComputedFields: never
        Insert: {
          ate?: string | null
          concluido_em?: string | null
          destinatarios?: number
          enviados?: number
          erro?: string | null
          falhas?: number
          id?: number
          iniciado_em?: string
          noticias?: number
          status?: string
        }
        Update: {
          ate?: string | null
          concluido_em?: string | null
          destinatarios?: number
          enviados?: number
          erro?: string | null
          falhas?: number
          id?: number
          iniciado_em?: string
          noticias?: number
          status?: string
        }
        Relationships: []
      }
      radar_prospects: {
        Row: {
          associacao: string
          atualizado_em: string
          cidade_uf: string | null
          cnpj: string | null
          criado_em: string
          criado_por: string | null
          descadastrado_em: string | null
          email: string
          email_alternativo: string | null
          fonte: string | null
          id: string
          observacoes: string | null
          site: string | null
          status: string
          token: string
          uf: string | null
          ultimo_envio_em: string | null
        }
        ComputedFields: never
        Insert: {
          associacao: string
          atualizado_em?: string
          cidade_uf?: string | null
          cnpj?: string | null
          criado_em?: string
          criado_por?: string | null
          descadastrado_em?: string | null
          email: string
          email_alternativo?: string | null
          fonte?: string | null
          id?: string
          observacoes?: string | null
          site?: string | null
          status?: string
          token?: string
          uf?: string | null
          ultimo_envio_em?: string | null
        }
        Update: {
          associacao?: string
          atualizado_em?: string
          cidade_uf?: string | null
          cnpj?: string | null
          criado_em?: string
          criado_por?: string | null
          descadastrado_em?: string | null
          email?: string
          email_alternativo?: string | null
          fonte?: string | null
          id?: string
          observacoes?: string | null
          site?: string | null
          status?: string
          token?: string
          uf?: string | null
          ultimo_envio_em?: string | null
        }
        Relationships: []
      }
      radar_visitas: {
        Row: {
          assinante_id: string | null
          cidade: string | null
          criado_em: string
          descartada: boolean
          dispositivo: string | null
          id: number
          ip_hash: string | null
          motivo_descarte: string | null
          navegador: string | null
          origem: string | null
          pagina: string
          pais: string | null
          provedor: string | null
          referencia: string | null
          uf: string | null
          utm_campaign: string | null
          utm_source: string | null
          visitante: string
        }
        ComputedFields: never
        Insert: {
          assinante_id?: string | null
          cidade?: string | null
          criado_em?: string
          descartada?: boolean
          dispositivo?: string | null
          id?: number
          ip_hash?: string | null
          motivo_descarte?: string | null
          navegador?: string | null
          origem?: string | null
          pagina?: string
          pais?: string | null
          provedor?: string | null
          referencia?: string | null
          uf?: string | null
          utm_campaign?: string | null
          utm_source?: string | null
          visitante: string
        }
        Update: {
          assinante_id?: string | null
          cidade?: string | null
          criado_em?: string
          descartada?: boolean
          dispositivo?: string | null
          id?: number
          ip_hash?: string | null
          motivo_descarte?: string | null
          navegador?: string | null
          origem?: string | null
          pagina?: string
          pais?: string | null
          provedor?: string | null
          referencia?: string | null
          uf?: string | null
          utm_campaign?: string | null
          utm_source?: string | null
          visitante?: string
        }
        Relationships: [
          {
            foreignKeyName: "radar_visitas_assinante_id_fkey"
            columns: ["assinante_id"]
            isOneToOne: false
            referencedRelation: "radar_assinantes"
            referencedColumns: ["id"]
          },
        ]
      }
      registros_ponto: {
        Row: {
          ajustado: boolean | null
          ajustado_em: string | null
          ajustado_por: string | null
          created_at: string
          data_hora: string
          data_hora_original: string | null
          dispositivo: string | null
          endereco_aproximado: string | null
          foto_url: string | null
          funcionario_id: string
          id: string
          ip: string | null
          latitude: number | null
          longitude: number | null
          motivo_ajuste: string | null
          observacao: string | null
          tipo: string
          tipo_original: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          ajustado?: boolean | null
          ajustado_em?: string | null
          ajustado_por?: string | null
          created_at?: string
          data_hora?: string
          data_hora_original?: string | null
          dispositivo?: string | null
          endereco_aproximado?: string | null
          foto_url?: string | null
          funcionario_id: string
          id?: string
          ip?: string | null
          latitude?: number | null
          longitude?: number | null
          motivo_ajuste?: string | null
          observacao?: string | null
          tipo: string
          tipo_original?: string | null
          user_agent?: string | null
        }
        Update: {
          ajustado?: boolean | null
          ajustado_em?: string | null
          ajustado_por?: string | null
          created_at?: string
          data_hora?: string
          data_hora_original?: string | null
          dispositivo?: string | null
          endereco_aproximado?: string | null
          foto_url?: string | null
          funcionario_id?: string
          id?: string
          ip?: string | null
          latitude?: number | null
          longitude?: number | null
          motivo_ajuste?: string | null
          observacao?: string | null
          tipo?: string
          tipo_original?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "registros_ponto_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      resend_config: {
        Row: {
          created_at: string
          from_email: string
          from_name: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_email: string
          from_name: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          from_email?: string
          from_name?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reunioes: {
        Row: {
          created_at: string
          data_fim: string
          data_inicio: string
          descricao: string | null
          google_event_id: string | null
          gravacao_ativa: boolean | null
          id: string
          link_convite: string | null
          max_participantes: number | null
          participantes: Json | null
          sala_id: string
          status: string
          titulo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_fim: string
          data_inicio: string
          descricao?: string | null
          google_event_id?: string | null
          gravacao_ativa?: boolean | null
          id?: string
          link_convite?: string | null
          max_participantes?: number | null
          participantes?: Json | null
          sala_id?: string
          status?: string
          titulo: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data_fim?: string
          data_inicio?: string
          descricao?: string | null
          google_event_id?: string | null
          gravacao_ativa?: boolean | null
          id?: string
          link_convite?: string | null
          max_participantes?: number | null
          participantes?: Json | null
          sala_id?: string
          status?: string
          titulo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      role_menu_permissions: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          menu_item: string
          pode_editar: boolean | null
          pode_visualizar: boolean | null
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          menu_item: string
          pode_editar?: boolean | null
          pode_visualizar?: boolean | null
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          menu_item?: string
          pode_editar?: boolean | null
          pode_visualizar?: boolean | null
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "role_menu_permissions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sga_automacao_config: {
        Row: {
          ativo: boolean
          corretora_id: string
          created_at: string
          filtro_data_cadastro_fim: string | null
          filtro_data_cadastro_inicio: string | null
          hinova_codigo_cliente: string | null
          hinova_pass: string
          hinova_url: string
          hinova_user: string
          hora_agendada: string | null
          id: string
          ultima_execucao: string | null
          ultima_origem: string | null
          ultimo_erro: string | null
          ultimo_status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          corretora_id: string
          created_at?: string
          filtro_data_cadastro_fim?: string | null
          filtro_data_cadastro_inicio?: string | null
          hinova_codigo_cliente?: string | null
          hinova_pass?: string
          hinova_url?: string
          hinova_user?: string
          hora_agendada?: string | null
          id?: string
          ultima_execucao?: string | null
          ultima_origem?: string | null
          ultimo_erro?: string | null
          ultimo_status?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          corretora_id?: string
          created_at?: string
          filtro_data_cadastro_fim?: string | null
          filtro_data_cadastro_inicio?: string | null
          hinova_codigo_cliente?: string | null
          hinova_pass?: string
          hinova_url?: string
          hinova_user?: string
          hora_agendada?: string | null
          id?: string
          ultima_execucao?: string | null
          ultima_origem?: string | null
          ultimo_erro?: string | null
          ultimo_status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sga_automacao_config_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: true
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      sga_automacao_execucoes: {
        Row: {
          bytes_baixados: number | null
          bytes_total: number | null
          config_id: string
          corretora_id: string
          created_at: string
          duracao_segundos: number | null
          erro: string | null
          etapa_atual: string | null
          filtros_aplicados: Json | null
          finalizado_at: string | null
          github_run_id: string | null
          github_run_url: string | null
          id: string
          iniciado_por: string | null
          mensagem: string | null
          nome_arquivo: string | null
          progresso_download: number | null
          progresso_importacao: number | null
          proxima_tentativa_at: string | null
          registros_processados: number | null
          registros_total: number | null
          retry_count: number | null
          status: string
          tipo_disparo: string | null
        }
        ComputedFields: never
        Insert: {
          bytes_baixados?: number | null
          bytes_total?: number | null
          config_id: string
          corretora_id: string
          created_at?: string
          duracao_segundos?: number | null
          erro?: string | null
          etapa_atual?: string | null
          filtros_aplicados?: Json | null
          finalizado_at?: string | null
          github_run_id?: string | null
          github_run_url?: string | null
          id?: string
          iniciado_por?: string | null
          mensagem?: string | null
          nome_arquivo?: string | null
          progresso_download?: number | null
          progresso_importacao?: number | null
          proxima_tentativa_at?: string | null
          registros_processados?: number | null
          registros_total?: number | null
          retry_count?: number | null
          status?: string
          tipo_disparo?: string | null
        }
        Update: {
          bytes_baixados?: number | null
          bytes_total?: number | null
          config_id?: string
          corretora_id?: string
          created_at?: string
          duracao_segundos?: number | null
          erro?: string | null
          etapa_atual?: string | null
          filtros_aplicados?: Json | null
          finalizado_at?: string | null
          github_run_id?: string | null
          github_run_url?: string | null
          id?: string
          iniciado_por?: string | null
          mensagem?: string | null
          nome_arquivo?: string | null
          progresso_download?: number | null
          progresso_importacao?: number | null
          proxima_tentativa_at?: string | null
          registros_processados?: number | null
          registros_total?: number | null
          retry_count?: number | null
          status?: string
          tipo_disparo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sga_automacao_execucoes_config_id_fkey"
            columns: ["config_id"]
            isOneToOne: false
            referencedRelation: "sga_automacao_config"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sga_automacao_execucoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      sga_dashboard_cache: {
        Row: {
          cache_key: string
          computed_at: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          computed_at?: string
          payload: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          computed_at?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      sga_eventos: {
        Row: {
          analista_responsavel: string | null
          ano_fabricacao: number | null
          associado_cidade: string | null
          associado_estado: string | null
          categoria_veiculo: string | null
          classificacao: string | null
          cooperativa: string | null
          created_at: string | null
          custo_evento: number | null
          data_alteracao: string | null
          data_cadastro_evento: string | null
          data_cadastro_item: string | null
          data_conclusao: string | null
          data_evento: string | null
          data_previsao_entrega: string | null
          data_ultima_alteracao_situacao: string | null
          data_ultima_descricao_interna: string | null
          envolvimento: string | null
          envolvimento_terceiro: string | null
          evento_cidade: string | null
          evento_estado: string | null
          evento_logradouro: string | null
          id: string
          importacao_id: string
          modelo_veiculo: string | null
          modelo_veiculo_terceiro: string | null
          motivo_evento: string | null
          numero_bo: string | null
          observacoes: string | null
          participacao: number | null
          passivel_ressarcimento: string | null
          placa: string | null
          placa_terceiro: string | null
          previsao_valor_reparo: number | null
          protocolo: string | null
          regional: string | null
          regional_veiculo: string | null
          situacao_analise_evento: string | null
          situacao_evento: string | null
          solicitou_carro_reserva: string | null
          tipo_evento: string | null
          tipo_veiculo_terceiro: string | null
          ultima_descricao_bo: string | null
          ultima_descricao_interna: string | null
          usuario_alteracao: string | null
          valor_mao_de_obra: number | null
          valor_protegido_veiculo: number | null
          valor_reparo: number | null
          voluntario: string | null
        }
        ComputedFields: never
        Insert: {
          analista_responsavel?: string | null
          ano_fabricacao?: number | null
          associado_cidade?: string | null
          associado_estado?: string | null
          categoria_veiculo?: string | null
          classificacao?: string | null
          cooperativa?: string | null
          created_at?: string | null
          custo_evento?: number | null
          data_alteracao?: string | null
          data_cadastro_evento?: string | null
          data_cadastro_item?: string | null
          data_conclusao?: string | null
          data_evento?: string | null
          data_previsao_entrega?: string | null
          data_ultima_alteracao_situacao?: string | null
          data_ultima_descricao_interna?: string | null
          envolvimento?: string | null
          envolvimento_terceiro?: string | null
          evento_cidade?: string | null
          evento_estado?: string | null
          evento_logradouro?: string | null
          id?: string
          importacao_id: string
          modelo_veiculo?: string | null
          modelo_veiculo_terceiro?: string | null
          motivo_evento?: string | null
          numero_bo?: string | null
          observacoes?: string | null
          participacao?: number | null
          passivel_ressarcimento?: string | null
          placa?: string | null
          placa_terceiro?: string | null
          previsao_valor_reparo?: number | null
          protocolo?: string | null
          regional?: string | null
          regional_veiculo?: string | null
          situacao_analise_evento?: string | null
          situacao_evento?: string | null
          solicitou_carro_reserva?: string | null
          tipo_evento?: string | null
          tipo_veiculo_terceiro?: string | null
          ultima_descricao_bo?: string | null
          ultima_descricao_interna?: string | null
          usuario_alteracao?: string | null
          valor_mao_de_obra?: number | null
          valor_protegido_veiculo?: number | null
          valor_reparo?: number | null
          voluntario?: string | null
        }
        Update: {
          analista_responsavel?: string | null
          ano_fabricacao?: number | null
          associado_cidade?: string | null
          associado_estado?: string | null
          categoria_veiculo?: string | null
          classificacao?: string | null
          cooperativa?: string | null
          created_at?: string | null
          custo_evento?: number | null
          data_alteracao?: string | null
          data_cadastro_evento?: string | null
          data_cadastro_item?: string | null
          data_conclusao?: string | null
          data_evento?: string | null
          data_previsao_entrega?: string | null
          data_ultima_alteracao_situacao?: string | null
          data_ultima_descricao_interna?: string | null
          envolvimento?: string | null
          envolvimento_terceiro?: string | null
          evento_cidade?: string | null
          evento_estado?: string | null
          evento_logradouro?: string | null
          id?: string
          importacao_id?: string
          modelo_veiculo?: string | null
          modelo_veiculo_terceiro?: string | null
          motivo_evento?: string | null
          numero_bo?: string | null
          observacoes?: string | null
          participacao?: number | null
          passivel_ressarcimento?: string | null
          placa?: string | null
          placa_terceiro?: string | null
          previsao_valor_reparo?: number | null
          protocolo?: string | null
          regional?: string | null
          regional_veiculo?: string | null
          situacao_analise_evento?: string | null
          situacao_evento?: string | null
          solicitou_carro_reserva?: string | null
          tipo_evento?: string | null
          tipo_veiculo_terceiro?: string | null
          ultima_descricao_bo?: string | null
          ultima_descricao_interna?: string | null
          usuario_alteracao?: string | null
          valor_mao_de_obra?: number | null
          valor_protegido_veiculo?: number | null
          valor_reparo?: number | null
          voluntario?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sga_eventos_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "sga_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      sga_eventos_historico: {
        Row: {
          created_at: string
          evento_id: string
          id: string
          importacao_id: string | null
          protocolo: string | null
          situacao_anterior: string | null
          situacao_nova: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          evento_id: string
          id?: string
          importacao_id?: string | null
          protocolo?: string | null
          situacao_anterior?: string | null
          situacao_nova: string
        }
        Update: {
          created_at?: string
          evento_id?: string
          id?: string
          importacao_id?: string | null
          protocolo?: string | null
          situacao_anterior?: string | null
          situacao_nova?: string
        }
        Relationships: [
          {
            foreignKeyName: "sga_eventos_historico_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "sga_eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sga_eventos_historico_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "sga_eventos_ativos"
            referencedColumns: ["id"]
          },
        ]
      }
      sga_importacoes: {
        Row: {
          ativo: boolean | null
          corretora_id: string | null
          created_at: string | null
          id: string
          importado_por: string | null
          meta: Json | null
          nome_arquivo: string
          total_registros: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          corretora_id?: string | null
          created_at?: string | null
          id?: string
          importado_por?: string | null
          meta?: Json | null
          nome_arquivo: string
          total_registros?: number | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean | null
          corretora_id?: string | null
          created_at?: string | null
          id?: string
          importado_por?: string | null
          meta?: Json | null
          nome_arquivo?: string
          total_registros?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sga_importacoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      sinistro_acompanhamento: {
        Row: {
          atendimento_id: string
          cilia_budget_id: string | null
          cilia_enviado: boolean | null
          cilia_enviado_em: string | null
          cilia_response: Json | null
          comite_data: string | null
          comite_decisao: string | null
          comite_observacoes: string | null
          comite_participantes: string[] | null
          comite_status: string | null
          cota_participacao: number | null
          cota_percentual: number | null
          created_at: string
          created_by: string | null
          custo_mao_obra: number | null
          custo_outros: number | null
          custo_pecas: number | null
          custo_servicos: number | null
          desistencia: boolean | null
          desistencia_data: string | null
          desistencia_motivo: string | null
          entrevista_data: string | null
          entrevista_preenchida_por: string | null
          entrevista_respostas: Json | null
          finalizado: boolean | null
          finalizado_data: string | null
          finalizado_observacoes: string | null
          finalizado_por: string | null
          financeiro_comprovante_url: string | null
          financeiro_data_pagamento: string | null
          financeiro_forma_pagamento: string | null
          financeiro_status: string | null
          financeiro_valor_aprovado: number | null
          financeiro_valor_pago: number | null
          id: string
          numero_formulario: string | null
          oficina_cnpj: string | null
          oficina_contato: string | null
          oficina_endereco: string | null
          oficina_nome: string | null
          oficina_tipo: string | null
          parecer_analista: string | null
          parecer_analista_data: string | null
          parecer_analista_justificativa: string | null
          parecer_associacao: string | null
          parecer_associacao_data: string | null
          parecer_associacao_justificativa: string | null
          pecas_aprovadas: boolean | null
          pecas_descricao: string | null
          pecas_valor_total: number | null
          reparo_autorizado: boolean | null
          reparo_autorizado_por: string | null
          reparo_data_autorizacao: string | null
          reparo_observacoes: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          atendimento_id: string
          cilia_budget_id?: string | null
          cilia_enviado?: boolean | null
          cilia_enviado_em?: string | null
          cilia_response?: Json | null
          comite_data?: string | null
          comite_decisao?: string | null
          comite_observacoes?: string | null
          comite_participantes?: string[] | null
          comite_status?: string | null
          cota_participacao?: number | null
          cota_percentual?: number | null
          created_at?: string
          created_by?: string | null
          custo_mao_obra?: number | null
          custo_outros?: number | null
          custo_pecas?: number | null
          custo_servicos?: number | null
          desistencia?: boolean | null
          desistencia_data?: string | null
          desistencia_motivo?: string | null
          entrevista_data?: string | null
          entrevista_preenchida_por?: string | null
          entrevista_respostas?: Json | null
          finalizado?: boolean | null
          finalizado_data?: string | null
          finalizado_observacoes?: string | null
          finalizado_por?: string | null
          financeiro_comprovante_url?: string | null
          financeiro_data_pagamento?: string | null
          financeiro_forma_pagamento?: string | null
          financeiro_status?: string | null
          financeiro_valor_aprovado?: number | null
          financeiro_valor_pago?: number | null
          id?: string
          numero_formulario?: string | null
          oficina_cnpj?: string | null
          oficina_contato?: string | null
          oficina_endereco?: string | null
          oficina_nome?: string | null
          oficina_tipo?: string | null
          parecer_analista?: string | null
          parecer_analista_data?: string | null
          parecer_analista_justificativa?: string | null
          parecer_associacao?: string | null
          parecer_associacao_data?: string | null
          parecer_associacao_justificativa?: string | null
          pecas_aprovadas?: boolean | null
          pecas_descricao?: string | null
          pecas_valor_total?: number | null
          reparo_autorizado?: boolean | null
          reparo_autorizado_por?: string | null
          reparo_data_autorizacao?: string | null
          reparo_observacoes?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          atendimento_id?: string
          cilia_budget_id?: string | null
          cilia_enviado?: boolean | null
          cilia_enviado_em?: string | null
          cilia_response?: Json | null
          comite_data?: string | null
          comite_decisao?: string | null
          comite_observacoes?: string | null
          comite_participantes?: string[] | null
          comite_status?: string | null
          cota_participacao?: number | null
          cota_percentual?: number | null
          created_at?: string
          created_by?: string | null
          custo_mao_obra?: number | null
          custo_outros?: number | null
          custo_pecas?: number | null
          custo_servicos?: number | null
          desistencia?: boolean | null
          desistencia_data?: string | null
          desistencia_motivo?: string | null
          entrevista_data?: string | null
          entrevista_preenchida_por?: string | null
          entrevista_respostas?: Json | null
          finalizado?: boolean | null
          finalizado_data?: string | null
          finalizado_observacoes?: string | null
          finalizado_por?: string | null
          financeiro_comprovante_url?: string | null
          financeiro_data_pagamento?: string | null
          financeiro_forma_pagamento?: string | null
          financeiro_status?: string | null
          financeiro_valor_aprovado?: number | null
          financeiro_valor_pago?: number | null
          id?: string
          numero_formulario?: string | null
          oficina_cnpj?: string | null
          oficina_contato?: string | null
          oficina_endereco?: string | null
          oficina_nome?: string | null
          oficina_tipo?: string | null
          parecer_analista?: string | null
          parecer_analista_data?: string | null
          parecer_analista_justificativa?: string | null
          parecer_associacao?: string | null
          parecer_associacao_data?: string | null
          parecer_associacao_justificativa?: string | null
          pecas_aprovadas?: boolean | null
          pecas_descricao?: string | null
          pecas_valor_total?: number | null
          reparo_autorizado?: boolean | null
          reparo_autorizado_por?: string | null
          reparo_data_autorizacao?: string | null
          reparo_observacoes?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sinistro_acompanhamento_atendimento_id_fkey"
            columns: ["atendimento_id"]
            isOneToOne: true
            referencedRelation: "atendimentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sinistro_acompanhamento_entrevista_preenchida_por_fkey"
            columns: ["entrevista_preenchida_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sinistro_pergunta_categorias: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          nome: string
          ordem: number
          tipo_sinistro: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome: string
          ordem?: number
          tipo_sinistro: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome?: string
          ordem?: number
          tipo_sinistro?: string
          updated_at?: string
        }
        Relationships: []
      }
      sinistro_perguntas: {
        Row: {
          ativo: boolean
          auto_preenchivel: string | null
          categoria_id: string | null
          created_at: string
          id: string
          nivel_alerta: string | null
          obrigatoria: boolean
          opcoes: Json | null
          ordem: number
          pergunta: string
          peso: number
          peso_negativo: string[] | null
          peso_positivo: string[] | null
          tipo_campo: string
          tipo_sinistro: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          auto_preenchivel?: string | null
          categoria_id?: string | null
          created_at?: string
          id?: string
          nivel_alerta?: string | null
          obrigatoria?: boolean
          opcoes?: Json | null
          ordem?: number
          pergunta: string
          peso?: number
          peso_negativo?: string[] | null
          peso_positivo?: string[] | null
          tipo_campo?: string
          tipo_sinistro: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          auto_preenchivel?: string | null
          categoria_id?: string | null
          created_at?: string
          id?: string
          nivel_alerta?: string | null
          obrigatoria?: boolean
          opcoes?: Json | null
          ordem?: number
          pergunta?: string
          peso?: number
          peso_negativo?: string[] | null
          peso_positivo?: string[] | null
          tipo_campo?: string
          tipo_sinistro?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sinistro_perguntas_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "sinistro_pergunta_categorias"
            referencedColumns: ["id"]
          },
        ]
      }
      status_config: {
        Row: {
          ativo: boolean
          cor: string
          created_at: string
          fluxo_id: string | null
          id: string
          is_final: boolean | null
          nome: string
          ordem: number
          prazo_horas: number
          tipo_etapa: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string
          created_at?: string
          fluxo_id?: string | null
          id?: string
          is_final?: boolean | null
          nome: string
          ordem?: number
          prazo_horas?: number
          tipo_etapa?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cor?: string
          created_at?: string
          fluxo_id?: string | null
          id?: string
          is_final?: boolean | null
          nome?: string
          ordem?: number
          prazo_horas?: number
          tipo_etapa?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "status_config_fluxo_id_fkey"
            columns: ["fluxo_id"]
            isOneToOne: false
            referencedRelation: "fluxos"
            referencedColumns: ["id"]
          },
        ]
      }
      status_publicos_config: {
        Row: {
          created_at: string | null
          descricao_publica: string | null
          fluxo_id: string
          id: string
          ordem_exibicao: number | null
          status_nome: string
          updated_at: string | null
          visivel_publico: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          descricao_publica?: string | null
          fluxo_id: string
          id?: string
          ordem_exibicao?: number | null
          status_nome: string
          updated_at?: string | null
          visivel_publico?: boolean | null
        }
        Update: {
          created_at?: string | null
          descricao_publica?: string | null
          fluxo_id?: string
          id?: string
          ordem_exibicao?: number | null
          status_nome?: string
          updated_at?: string | null
          visivel_publico?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "status_publicos_config_fluxo_id_fkey"
            columns: ["fluxo_id"]
            isOneToOne: false
            referencedRelation: "fluxos"
            referencedColumns: ["id"]
          },
        ]
      }
      subdominios_personalizados: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          subdominio: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          subdominio: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          subdominio?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      termos: {
        Row: {
          arquivo_nome: string
          arquivo_url: string
          ativo: boolean | null
          corretora_id: string | null
          created_at: string | null
          created_by: string
          descricao: string | null
          id: string
          obrigatorio: boolean | null
          ordem: number | null
          tipo_sinistro: string[] | null
          titulo: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo_nome: string
          arquivo_url: string
          ativo?: boolean | null
          corretora_id?: string | null
          created_at?: string | null
          created_by: string
          descricao?: string | null
          id?: string
          obrigatorio?: boolean | null
          ordem?: number | null
          tipo_sinistro?: string[] | null
          titulo: string
          updated_at?: string | null
        }
        Update: {
          arquivo_nome?: string
          arquivo_url?: string
          ativo?: boolean | null
          corretora_id?: string | null
          created_at?: string | null
          created_by?: string
          descricao?: string | null
          id?: string
          obrigatorio?: boolean | null
          ordem?: number | null
          tipo_sinistro?: string[] | null
          titulo?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "termos_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      termos_aceitos: {
        Row: {
          aceito_em: string | null
          id: string
          ip_address: string | null
          termo_hash: string | null
          termo_id: string
          termo_version: number | null
          user_agent: string | null
          vistoria_id: string
        }
        ComputedFields: never
        Insert: {
          aceito_em?: string | null
          id?: string
          ip_address?: string | null
          termo_hash?: string | null
          termo_id: string
          termo_version?: number | null
          user_agent?: string | null
          vistoria_id: string
        }
        Update: {
          aceito_em?: string | null
          id?: string
          ip_address?: string | null
          termo_hash?: string | null
          termo_id?: string
          termo_version?: number | null
          user_agent?: string | null
          vistoria_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "termos_aceitos_termo_id_fkey"
            columns: ["termo_id"]
            isOneToOne: false
            referencedRelation: "termos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "termos_aceitos_vistoria_id_fkey"
            columns: ["vistoria_id"]
            isOneToOne: false
            referencedRelation: "vistorias"
            referencedColumns: ["id"]
          },
        ]
      }
      trust_cadeia_ancoras: {
        Row: {
          created_at: string
          evento_id: number
          eventos_removidos: number
          hash_anterior_registrado: string
          hash_ultimo_mantido: string
          id: number
          motivo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          evento_id: number
          eventos_removidos: number
          hash_anterior_registrado: string
          hash_ultimo_mantido: string
          id?: number
          motivo: string
        }
        Update: {
          created_at?: string
          evento_id?: number
          eventos_removidos?: number
          hash_anterior_registrado?: string
          hash_ultimo_mantido?: string
          id?: number
          motivo?: string
        }
        Relationships: [
          {
            foreignKeyName: "trust_cadeia_ancoras_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: true
            referencedRelation: "trust_eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      trust_documentos: {
        Row: {
          codigo: string
          created_at: string
          created_by: string | null
          emissor_id: string
          emitido_em: string
          id: string
          motivo_status: string | null
          origem: string
          origem_id: string | null
          status: string
          tipo: string
          titulo_publico: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          created_at?: string
          created_by?: string | null
          emissor_id: string
          emitido_em?: string
          id?: string
          motivo_status?: string | null
          origem: string
          origem_id?: string | null
          status?: string
          tipo: string
          titulo_publico: string
        }
        Update: {
          codigo?: string
          created_at?: string
          created_by?: string | null
          emissor_id?: string
          emitido_em?: string
          id?: string
          motivo_status?: string | null
          origem?: string
          origem_id?: string | null
          status?: string
          tipo?: string
          titulo_publico?: string
        }
        Relationships: [
          {
            foreignKeyName: "trust_documentos_emissor_id_fkey"
            columns: ["emissor_id"]
            isOneToOne: false
            referencedRelation: "trust_emissores"
            referencedColumns: ["id"]
          },
        ]
      }
      trust_emissores: {
        Row: {
          ativo: boolean
          cnpj: string | null
          created_at: string
          id: string
          nome: string
          selo_config: NonNullable<Json>
          slug: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cnpj?: string | null
          created_at?: string
          id?: string
          nome: string
          selo_config?: NonNullable<Json>
          slug: string
        }
        Update: {
          ativo?: boolean
          cnpj?: string | null
          created_at?: string
          id?: string
          nome?: string
          selo_config?: NonNullable<Json>
          slug?: string
        }
        Relationships: []
      }
      trust_eventos: {
        Row: {
          ator_id: string | null
          created_at: string
          dados: Json | null
          descricao: string
          documento_id: string
          hash: string
          hash_anterior: string
          id: number
          publico: boolean
          tipo: string
          versao_id: string | null
        }
        ComputedFields: never
        Insert: {
          ator_id?: string | null
          created_at?: string
          dados?: Json | null
          descricao: string
          documento_id: string
          hash?: string
          hash_anterior?: string
          id?: number
          publico?: boolean
          tipo: string
          versao_id?: string | null
        }
        Update: {
          ator_id?: string | null
          created_at?: string
          dados?: Json | null
          descricao?: string
          documento_id?: string
          hash?: string
          hash_anterior?: string
          id?: number
          publico?: boolean
          tipo?: string
          versao_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trust_eventos_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "trust_documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trust_eventos_versao_id_fkey"
            columns: ["versao_id"]
            isOneToOne: false
            referencedRelation: "trust_versoes"
            referencedColumns: ["id"]
          },
        ]
      }
      trust_versoes: {
        Row: {
          carimbo_em: string | null
          carimbo_path: string | null
          carimbo_status: string
          carimbo_tentativas: number
          created_at: string
          documento_id: string
          hash_sha256: string
          id: string
          selo_em: string | null
          selo_status: string
          storage_bucket: string | null
          storage_path: string | null
          tamanho: number | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          carimbo_em?: string | null
          carimbo_path?: string | null
          carimbo_status?: string
          carimbo_tentativas?: number
          created_at?: string
          documento_id: string
          hash_sha256: string
          id?: string
          selo_em?: string | null
          selo_status?: string
          storage_bucket?: string | null
          storage_path?: string | null
          tamanho?: number | null
          tipo: string
        }
        Update: {
          carimbo_em?: string | null
          carimbo_path?: string | null
          carimbo_status?: string
          carimbo_tentativas?: number
          created_at?: string
          documento_id?: string
          hash_sha256?: string
          id?: string
          selo_em?: string | null
          selo_status?: string
          storage_bucket?: string | null
          storage_path?: string | null
          tamanho?: number | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "trust_versoes_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "trust_documentos"
            referencedColumns: ["id"]
          },
        ]
      }
      uonisign_config: {
        Row: {
          chave: string
          updated_at: string
          updated_by: string | null
          valor: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          chave: string
          updated_at?: string
          updated_by?: string | null
          valor?: NonNullable<Json>
        }
        Update: {
          chave?: string
          updated_at?: string
          updated_by?: string | null
          valor?: NonNullable<Json>
        }
        Relationships: []
      }
      user_fluxo_permissions: {
        Row: {
          created_at: string
          created_by: string | null
          fluxo_id: string
          id: string
          pode_editar: boolean
          pode_visualizar: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          fluxo_id: string
          id?: string
          pode_editar?: boolean
          pode_visualizar?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          fluxo_id?: string
          id?: string
          pode_editar?: boolean
          pode_visualizar?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_fluxo_permissions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_fluxo_permissions_fluxo_id_fkey"
            columns: ["fluxo_id"]
            isOneToOne: false
            referencedRelation: "fluxos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_fluxo_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_logs: {
        Row: {
          action: string
          changes: Json | null
          created_at: string | null
          id: string
          target_user_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string | null
          id?: string
          target_user_id: string
          user_id: string
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string | null
          id?: string
          target_user_id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_menu_permissions: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          menu_item: string
          pode_editar: boolean | null
          pode_visualizar: boolean | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          menu_item: string
          pode_editar?: boolean | null
          pode_visualizar?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          menu_item?: string
          pode_editar?: boolean | null
          pode_visualizar?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_menu_permissions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_menu_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_totp: {
        Row: {
          created_at: string | null
          enabled: boolean | null
          id: string
          secret: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          enabled?: boolean | null
          id?: string
          secret: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          enabled?: boolean | null
          id?: string
          secret?: string
          user_id?: string
        }
        Relationships: []
      }
      veiculo_snapshot_diario: {
        Row: {
          chassi: string | null
          corretora_id: string
          data: string
          placa: string
          situacao: string | null
        }
        ComputedFields: never
        Insert: {
          chassi?: string | null
          corretora_id: string
          data: string
          placa: string
          situacao?: string | null
        }
        Update: {
          chassi?: string | null
          corretora_id?: string
          data?: string
          placa?: string
          situacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "veiculo_snapshot_diario_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      visitor_logs: {
        Row: {
          browser: string | null
          created_at: string | null
          device_type: string | null
          duration_seconds: number | null
          id: string
          language: string | null
          os: string | null
          page: string
          referrer: string | null
          screen_height: number | null
          screen_width: number | null
          session_id: string
          timezone: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          created_at?: string | null
          device_type?: string | null
          duration_seconds?: number | null
          id?: string
          language?: string | null
          os?: string | null
          page: string
          referrer?: string | null
          screen_height?: number | null
          screen_width?: number | null
          session_id: string
          timezone?: string | null
          user_id?: string | null
        }
        Update: {
          browser?: string | null
          created_at?: string | null
          device_type?: string | null
          duration_seconds?: number | null
          id?: string
          language?: string | null
          os?: string | null
          page?: string
          referrer?: string | null
          screen_height?: number | null
          screen_width?: number | null
          session_id?: string
          timezone?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      vistoria_config_corretora: {
        Row: {
          corretora_id: string
          created_at: string
          id: string
          prazo_expiracao_link_horas: number
          prazo_realizacao_dias: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corretora_id: string
          created_at?: string
          id?: string
          prazo_expiracao_link_horas?: number
          prazo_realizacao_dias?: number
          updated_at?: string
        }
        Update: {
          corretora_id?: string
          created_at?: string
          id?: string
          prazo_expiracao_link_horas?: number
          prazo_realizacao_dias?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vistoria_config_corretora_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: true
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      vistoria_fotos: {
        Row: {
          analise_ia: Json | null
          analise_manual: boolean | null
          aprovada_em: string | null
          aprovada_por: string | null
          arquivo_nome: string
          arquivo_tamanho: number | null
          arquivo_url: string
          created_at: string
          id: string
          observacao_reprovacao: string | null
          ordem: number
          posicao: string
          status_analise: string | null
          status_aprovacao: string | null
          vistoria_id: string
        }
        ComputedFields: never
        Insert: {
          analise_ia?: Json | null
          analise_manual?: boolean | null
          aprovada_em?: string | null
          aprovada_por?: string | null
          arquivo_nome: string
          arquivo_tamanho?: number | null
          arquivo_url: string
          created_at?: string
          id?: string
          observacao_reprovacao?: string | null
          ordem: number
          posicao: string
          status_analise?: string | null
          status_aprovacao?: string | null
          vistoria_id: string
        }
        Update: {
          analise_ia?: Json | null
          analise_manual?: boolean | null
          aprovada_em?: string | null
          aprovada_por?: string | null
          arquivo_nome?: string
          arquivo_tamanho?: number | null
          arquivo_url?: string
          created_at?: string
          id?: string
          observacao_reprovacao?: string | null
          ordem?: number
          posicao?: string
          status_analise?: string | null
          status_aprovacao?: string | null
          vistoria_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vistoria_fotos_vistoria_id_fkey"
            columns: ["vistoria_id"]
            isOneToOne: false
            referencedRelation: "vistorias"
            referencedColumns: ["id"]
          },
        ]
      }
      vistoria_fotos_config: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          instrucoes: string | null
          label: string
          obrigatoria: boolean
          ordem: number
          tipo_sinistro: string | null
          tipo_vistoria: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          instrucoes?: string | null
          label: string
          obrigatoria?: boolean
          ordem?: number
          tipo_sinistro?: string | null
          tipo_vistoria: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          instrucoes?: string | null
          label?: string
          obrigatoria?: boolean
          ordem?: number
          tipo_sinistro?: string | null
          tipo_vistoria?: string
          updated_at?: string
        }
        Relationships: []
      }
      vistoria_prazo_config: {
        Row: {
          ativo: boolean
          corretora_id: string
          created_at: string
          id: string
          prazo_dias: number
          prazo_horas: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          corretora_id: string
          created_at?: string
          id?: string
          prazo_dias?: number
          prazo_horas?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          corretora_id?: string
          created_at?: string
          id?: string
          prazo_dias?: number
          prazo_horas?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vistoria_prazo_config_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: true
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      vistorias: {
        Row: {
          acionou_assistencia_24h: boolean | null
          analise_ia: Json | null
          assinatura_url: string | null
          atendimento_id: string | null
          atestado_obito_url: string | null
          bo_url: string | null
          cliente_cpf: string | null
          cliente_email: string | null
          cliente_nome: string | null
          cliente_telefone: string | null
          cnh_dados: Json | null
          cnh_url: string | null
          cof: string | null
          completed_at: string | null
          condutor_veiculo: string | null
          corretora_id: string | null
          created_at: string
          created_by: string
          crlv_fotos_urls: string[] | null
          croqui_acidente_url: string | null
          custo_acordo: number | null
          custo_oficina: number | null
          custo_perda_parcial: number | null
          custo_perda_total: number | null
          custo_reparo: number | null
          custo_terceiros: number | null
          danos_detectados: string[] | null
          data_evento: string | null
          data_incidente: string | null
          dias_validade: number | null
          endereco: string | null
          endereco_associado: string | null
          endereco_local_evento: string | null
          estava_chovendo: boolean | null
          fez_bo: boolean | null
          foi_hospital: boolean | null
          hora_evento: string | null
          horario_fim: string | null
          horario_inicio: string | null
          houve_remocao_veiculo: boolean | null
          id: string
          latitude: number | null
          laudo_alcoolemia_url: string | null
          laudo_medico_url: string | null
          link_expires_at: string | null
          link_token: string | null
          local_tem_camera: boolean | null
          longitude: number | null
          motorista_faleceu: boolean | null
          narrar_fatos: string | null
          numero: number
          observacoes_ia: string | null
          placa_terceiro: string | null
          policia_foi_local: boolean | null
          prazo_manual: boolean | null
          prazo_validade: string | null
          quilometragem: number | null
          relato_incidente: string | null
          relatorio_url: string | null
          status: string
          tem_terceiros: boolean | null
          terceiro_marca_modelo: string | null
          terceiro_nome: string | null
          terceiro_placa: string | null
          terceiro_telefone: string | null
          tipo_abertura: string
          tipo_pintura: string | null
          tipo_sinistro: string | null
          tipo_vistoria: string
          updated_at: string
          valor_franquia: number | null
          valor_indenizacao: number | null
          veiculo_ano: string | null
          veiculo_chassi: string | null
          veiculo_cor: string | null
          veiculo_fipe_codigo: string | null
          veiculo_fipe_data_consulta: string | null
          veiculo_marca: string | null
          veiculo_modelo: string | null
          veiculo_placa: string | null
          veiculo_tipo: string | null
          veiculo_uf: string | null
          veiculo_valor_fipe: number | null
          vitima_ou_causador: string | null
        }
        ComputedFields: never
        Insert: {
          acionou_assistencia_24h?: boolean | null
          analise_ia?: Json | null
          assinatura_url?: string | null
          atendimento_id?: string | null
          atestado_obito_url?: string | null
          bo_url?: string | null
          cliente_cpf?: string | null
          cliente_email?: string | null
          cliente_nome?: string | null
          cliente_telefone?: string | null
          cnh_dados?: Json | null
          cnh_url?: string | null
          cof?: string | null
          completed_at?: string | null
          condutor_veiculo?: string | null
          corretora_id?: string | null
          created_at?: string
          created_by: string
          crlv_fotos_urls?: string[] | null
          croqui_acidente_url?: string | null
          custo_acordo?: number | null
          custo_oficina?: number | null
          custo_perda_parcial?: number | null
          custo_perda_total?: number | null
          custo_reparo?: number | null
          custo_terceiros?: number | null
          danos_detectados?: string[] | null
          data_evento?: string | null
          data_incidente?: string | null
          dias_validade?: number | null
          endereco?: string | null
          endereco_associado?: string | null
          endereco_local_evento?: string | null
          estava_chovendo?: boolean | null
          fez_bo?: boolean | null
          foi_hospital?: boolean | null
          hora_evento?: string | null
          horario_fim?: string | null
          horario_inicio?: string | null
          houve_remocao_veiculo?: boolean | null
          id?: string
          latitude?: number | null
          laudo_alcoolemia_url?: string | null
          laudo_medico_url?: string | null
          link_expires_at?: string | null
          link_token?: string | null
          local_tem_camera?: boolean | null
          longitude?: number | null
          motorista_faleceu?: boolean | null
          narrar_fatos?: string | null
          numero?: number
          observacoes_ia?: string | null
          placa_terceiro?: string | null
          policia_foi_local?: boolean | null
          prazo_manual?: boolean | null
          prazo_validade?: string | null
          quilometragem?: number | null
          relato_incidente?: string | null
          relatorio_url?: string | null
          status?: string
          tem_terceiros?: boolean | null
          terceiro_marca_modelo?: string | null
          terceiro_nome?: string | null
          terceiro_placa?: string | null
          terceiro_telefone?: string | null
          tipo_abertura: string
          tipo_pintura?: string | null
          tipo_sinistro?: string | null
          tipo_vistoria: string
          updated_at?: string
          valor_franquia?: number | null
          valor_indenizacao?: number | null
          veiculo_ano?: string | null
          veiculo_chassi?: string | null
          veiculo_cor?: string | null
          veiculo_fipe_codigo?: string | null
          veiculo_fipe_data_consulta?: string | null
          veiculo_marca?: string | null
          veiculo_modelo?: string | null
          veiculo_placa?: string | null
          veiculo_tipo?: string | null
          veiculo_uf?: string | null
          veiculo_valor_fipe?: number | null
          vitima_ou_causador?: string | null
        }
        Update: {
          acionou_assistencia_24h?: boolean | null
          analise_ia?: Json | null
          assinatura_url?: string | null
          atendimento_id?: string | null
          atestado_obito_url?: string | null
          bo_url?: string | null
          cliente_cpf?: string | null
          cliente_email?: string | null
          cliente_nome?: string | null
          cliente_telefone?: string | null
          cnh_dados?: Json | null
          cnh_url?: string | null
          cof?: string | null
          completed_at?: string | null
          condutor_veiculo?: string | null
          corretora_id?: string | null
          created_at?: string
          created_by?: string
          crlv_fotos_urls?: string[] | null
          croqui_acidente_url?: string | null
          custo_acordo?: number | null
          custo_oficina?: number | null
          custo_perda_parcial?: number | null
          custo_perda_total?: number | null
          custo_reparo?: number | null
          custo_terceiros?: number | null
          danos_detectados?: string[] | null
          data_evento?: string | null
          data_incidente?: string | null
          dias_validade?: number | null
          endereco?: string | null
          endereco_associado?: string | null
          endereco_local_evento?: string | null
          estava_chovendo?: boolean | null
          fez_bo?: boolean | null
          foi_hospital?: boolean | null
          hora_evento?: string | null
          horario_fim?: string | null
          horario_inicio?: string | null
          houve_remocao_veiculo?: boolean | null
          id?: string
          latitude?: number | null
          laudo_alcoolemia_url?: string | null
          laudo_medico_url?: string | null
          link_expires_at?: string | null
          link_token?: string | null
          local_tem_camera?: boolean | null
          longitude?: number | null
          motorista_faleceu?: boolean | null
          narrar_fatos?: string | null
          numero?: number
          observacoes_ia?: string | null
          placa_terceiro?: string | null
          policia_foi_local?: boolean | null
          prazo_manual?: boolean | null
          prazo_validade?: string | null
          quilometragem?: number | null
          relato_incidente?: string | null
          relatorio_url?: string | null
          status?: string
          tem_terceiros?: boolean | null
          terceiro_marca_modelo?: string | null
          terceiro_nome?: string | null
          terceiro_placa?: string | null
          terceiro_telefone?: string | null
          tipo_abertura?: string
          tipo_pintura?: string | null
          tipo_sinistro?: string | null
          tipo_vistoria?: string
          updated_at?: string
          valor_franquia?: number | null
          valor_indenizacao?: number | null
          veiculo_ano?: string | null
          veiculo_chassi?: string | null
          veiculo_cor?: string | null
          veiculo_fipe_codigo?: string | null
          veiculo_fipe_data_consulta?: string | null
          veiculo_marca?: string | null
          veiculo_modelo?: string | null
          veiculo_placa?: string | null
          veiculo_tipo?: string | null
          veiculo_uf?: string | null
          veiculo_valor_fipe?: number | null
          vitima_ou_causador?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vistorias_atendimento_id_fkey"
            columns: ["atendimento_id"]
            isOneToOne: false
            referencedRelation: "atendimentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vistorias_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_config: {
        Row: {
          ativo: boolean | null
          corretora_id: string | null
          created_at: string | null
          created_by: string | null
          envio_automatico_cobranca: boolean | null
          envio_automatico_eventos: boolean | null
          envio_automatico_mgf: boolean | null
          fluxo_cobranca_id: string | null
          fluxo_eventos_id: string | null
          fluxo_mgf_id: string | null
          horario_envio: string | null
          id: string
          n8n_ativo: boolean | null
          n8n_webhook_url: string | null
          nome_exibicao: string | null
          notificar_ativo: boolean | null
          notificar_numero: string | null
          reset_keywords: string[] | null
          telefone_whatsapp: string
          timeout_minutos: number | null
          ultimo_envio_automatico: string | null
          ultimo_erro_envio: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          corretora_id?: string | null
          created_at?: string | null
          created_by?: string | null
          envio_automatico_cobranca?: boolean | null
          envio_automatico_eventos?: boolean | null
          envio_automatico_mgf?: boolean | null
          fluxo_cobranca_id?: string | null
          fluxo_eventos_id?: string | null
          fluxo_mgf_id?: string | null
          horario_envio?: string | null
          id?: string
          n8n_ativo?: boolean | null
          n8n_webhook_url?: string | null
          nome_exibicao?: string | null
          notificar_ativo?: boolean | null
          notificar_numero?: string | null
          reset_keywords?: string[] | null
          telefone_whatsapp: string
          timeout_minutos?: number | null
          ultimo_envio_automatico?: string | null
          ultimo_erro_envio?: string | null
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          corretora_id?: string | null
          created_at?: string | null
          created_by?: string | null
          envio_automatico_cobranca?: boolean | null
          envio_automatico_eventos?: boolean | null
          envio_automatico_mgf?: boolean | null
          fluxo_cobranca_id?: string | null
          fluxo_eventos_id?: string | null
          fluxo_mgf_id?: string | null
          horario_envio?: string | null
          id?: string
          n8n_ativo?: boolean | null
          n8n_webhook_url?: string | null
          nome_exibicao?: string | null
          notificar_ativo?: boolean | null
          notificar_numero?: string | null
          reset_keywords?: string[] | null
          telefone_whatsapp?: string
          timeout_minutos?: number | null
          ultimo_envio_automatico?: string | null
          ultimo_erro_envio?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_config_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: true
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_config_fluxo_cobranca_id_fkey"
            columns: ["fluxo_cobranca_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_flows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_config_fluxo_eventos_id_fkey"
            columns: ["fluxo_eventos_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_flows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_config_fluxo_mgf_id_fkey"
            columns: ["fluxo_mgf_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_flows"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_contact_flow_state: {
        Row: {
          completed_at: string | null
          contact_id: string
          current_step_key: string | null
          flow_id: string
          id: string
          last_interaction_at: string | null
          started_at: string
          status: string
          variables: Json | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          contact_id: string
          current_step_key?: string | null
          flow_id: string
          id?: string
          last_interaction_at?: string | null
          started_at?: string
          status?: string
          variables?: Json | null
        }
        Update: {
          completed_at?: string | null
          contact_id?: string
          current_step_key?: string | null
          flow_id?: string
          id?: string
          last_interaction_at?: string | null
          started_at?: string
          status?: string
          variables?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_contact_flow_state_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_contact_flow_state_flow_id_fkey"
            columns: ["flow_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_flows"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_contacts: {
        Row: {
          archived: boolean
          assigned_to: string | null
          audio_blocked: boolean
          avatar_url: string | null
          corretora_id: string | null
          created_at: string
          human_mode: boolean
          human_mode_at: string | null
          human_mode_by: string | null
          id: string
          last_message_at: string | null
          last_message_preview: string | null
          metadata: Json | null
          name: string | null
          phone: string
          profile_name: string | null
          tags: string[] | null
          unread_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          assigned_to?: string | null
          audio_blocked?: boolean
          avatar_url?: string | null
          corretora_id?: string | null
          created_at?: string
          human_mode?: boolean
          human_mode_at?: string | null
          human_mode_by?: string | null
          id?: string
          last_message_at?: string | null
          last_message_preview?: string | null
          metadata?: Json | null
          name?: string | null
          phone: string
          profile_name?: string | null
          tags?: string[] | null
          unread_count?: number
          updated_at?: string
        }
        Update: {
          archived?: boolean
          assigned_to?: string | null
          audio_blocked?: boolean
          avatar_url?: string | null
          corretora_id?: string | null
          created_at?: string
          human_mode?: boolean
          human_mode_at?: string | null
          human_mode_by?: string | null
          id?: string
          last_message_at?: string | null
          last_message_preview?: string | null
          metadata?: Json | null
          name?: string | null
          phone?: string
          profile_name?: string | null
          tags?: string[] | null
          unread_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_contacts_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_contacts_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_contacts_human_mode_by_fkey"
            columns: ["human_mode_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_flow_steps: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          flow_id: string
          id: string
          next_step_key: string | null
          step_key: string
          step_order: number
          type: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          flow_id: string
          id?: string
          next_step_key?: string | null
          step_key: string
          step_order?: number
          type: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          flow_id?: string
          id?: string
          next_step_key?: string | null
          step_key?: string
          step_order?: number
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_flow_steps_flow_id_fkey"
            columns: ["flow_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_flows"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_flows: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          priority: number
          trigger_config: Json | null
          trigger_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          priority?: number
          trigger_config?: Json | null
          trigger_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          priority?: number
          trigger_config?: Json | null
          trigger_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_flows_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_historico: {
        Row: {
          corretora_id: string | null
          created_at: string | null
          entregue_em: string | null
          enviado_em: string | null
          enviado_por: string | null
          erro_mensagem: string | null
          id: string
          lido_em: string | null
          mensagem: string
          meta_message_id: string | null
          status: string | null
          status_entrega: string | null
          telefone_destino: string
          template_id: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          corretora_id?: string | null
          created_at?: string | null
          entregue_em?: string | null
          enviado_em?: string | null
          enviado_por?: string | null
          erro_mensagem?: string | null
          id?: string
          lido_em?: string | null
          mensagem: string
          meta_message_id?: string | null
          status?: string | null
          status_entrega?: string | null
          telefone_destino: string
          template_id?: string | null
          tipo: string
        }
        Update: {
          corretora_id?: string | null
          created_at?: string | null
          entregue_em?: string | null
          enviado_em?: string | null
          enviado_por?: string | null
          erro_mensagem?: string | null
          id?: string
          lido_em?: string | null
          mensagem?: string
          meta_message_id?: string | null
          status?: string | null
          status_entrega?: string | null
          telefone_destino?: string
          template_id?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_historico_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_historico_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_messages: {
        Row: {
          body: string | null
          contact_id: string
          corretora_id: string | null
          created_at: string
          direction: string
          error_message: string | null
          id: string
          media_mime_type: string | null
          media_url: string | null
          meta_message_id: string | null
          raw_payload: Json | null
          sent_by: string | null
          status: string | null
          template_name: string | null
          template_variables: Json | null
          type: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          contact_id: string
          corretora_id?: string | null
          created_at?: string
          direction: string
          error_message?: string | null
          id?: string
          media_mime_type?: string | null
          media_url?: string | null
          meta_message_id?: string | null
          raw_payload?: Json | null
          sent_by?: string | null
          status?: string | null
          template_name?: string | null
          template_variables?: Json | null
          type?: string
        }
        Update: {
          body?: string | null
          contact_id?: string
          corretora_id?: string | null
          created_at?: string
          direction?: string
          error_message?: string | null
          id?: string
          media_mime_type?: string | null
          media_url?: string | null
          meta_message_id?: string | null
          raw_payload?: Json | null
          sent_by?: string | null
          status?: string | null
          template_name?: string | null
          template_variables?: Json | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_messages_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_messages_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_notificacao_global: {
        Row: {
          created_at: string | null
          id: string
          notificar_ativo: boolean | null
          notificar_numero: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          notificar_ativo?: boolean | null
          notificar_numero?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          notificar_ativo?: boolean | null
          notificar_numero?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      whatsapp_queue: {
        Row: {
          agendado_para: string | null
          corretora_id: string | null
          created_at: string | null
          erro_mensagem: string | null
          id: string
          max_tentativas: number | null
          mensagem: string
          prioridade: number | null
          status: string | null
          telefone_destino: string
          template_id: string | null
          tentativas: number | null
          tipo: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          agendado_para?: string | null
          corretora_id?: string | null
          created_at?: string | null
          erro_mensagem?: string | null
          id?: string
          max_tentativas?: number | null
          mensagem: string
          prioridade?: number | null
          status?: string | null
          telefone_destino: string
          template_id?: string | null
          tentativas?: number | null
          tipo: string
          updated_at?: string | null
        }
        Update: {
          agendado_para?: string | null
          corretora_id?: string | null
          created_at?: string | null
          erro_mensagem?: string | null
          id?: string
          max_tentativas?: number | null
          mensagem?: string
          prioridade?: number | null
          status?: string | null
          telefone_destino?: string
          template_id?: string | null
          tentativas?: number | null
          tipo?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_queue_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_queue_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_scheduled_messages: {
        Row: {
          contact_id: string
          created_at: string
          error_message: string | null
          flow_id: string | null
          id: string
          message: string
          phone: string
          scheduled_for: string
          sent_at: string | null
          status: string
          step_key: string | null
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          created_at?: string
          error_message?: string | null
          flow_id?: string | null
          id?: string
          message: string
          phone: string
          scheduled_for: string
          sent_at?: string | null
          status?: string
          step_key?: string | null
        }
        Update: {
          contact_id?: string
          created_at?: string
          error_message?: string | null
          flow_id?: string | null
          id?: string
          message?: string
          phone?: string
          scheduled_for?: string
          sent_at?: string | null
          status?: string
          step_key?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_scheduled_messages_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_scheduled_messages_flow_id_fkey"
            columns: ["flow_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_flows"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_template_schedules: {
        Row: {
          ativo: boolean
          corretora_id: string
          created_at: string
          created_by: string | null
          data_source: string
          day_of_month: number | null
          day_of_week: number | null
          frequency: string
          id: string
          last_error: string | null
          last_run_at: string | null
          last_status: string | null
          name: string
          next_run_at: string | null
          recipient_labels: NonNullable<Json>
          recipients: string[]
          send_time: string
          template_language: string
          template_name: string
          updated_at: string
          variable_map: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          corretora_id: string
          created_at?: string
          created_by?: string | null
          data_source: string
          day_of_month?: number | null
          day_of_week?: number | null
          frequency: string
          id?: string
          last_error?: string | null
          last_run_at?: string | null
          last_status?: string | null
          name: string
          next_run_at?: string | null
          recipient_labels?: NonNullable<Json>
          recipients?: string[]
          send_time?: string
          template_language?: string
          template_name: string
          updated_at?: string
          variable_map?: NonNullable<Json>
        }
        Update: {
          ativo?: boolean
          corretora_id?: string
          created_at?: string
          created_by?: string | null
          data_source?: string
          day_of_month?: number | null
          day_of_week?: number | null
          frequency?: string
          id?: string
          last_error?: string | null
          last_run_at?: string | null
          last_status?: string | null
          name?: string
          next_run_at?: string | null
          recipient_labels?: NonNullable<Json>
          recipients?: string[]
          send_time?: string
          template_language?: string
          template_name?: string
          updated_at?: string
          variable_map?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_template_schedules_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_templates: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          created_by: string | null
          formato: string
          id: string
          mensagem: string
          nome: string
          tipo: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          created_by?: string | null
          formato?: string
          id?: string
          mensagem: string
          nome: string
          tipo: string
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          created_by?: string | null
          formato?: string
          id?: string
          mensagem?: string
          nome?: string
          tipo?: string
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      cobranca_boletos_ativos: {
        Row: {
          cooperativa: string | null
          corretora_id: string | null
          created_at: string | null
          dados_extras: Json | null
          data_pagamento: string | null
          data_vencimento: string | null
          data_vencimento_original: string | null
          dia_vencimento_veiculo: number | null
          id: string | null
          importacao_id: string | null
          nome: string | null
          origem_importacao: string | null
          placas: string | null
          qtde_dias_atraso_vencimento_original: number | null
          regional_boleto: string | null
          situacao: string | null
          valor: number | null
          voluntario: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "cobranca_boletos_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "cobranca_importacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cobranca_importacoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      mgf_dados_ativos: {
        Row: {
          associado: string | null
          categoria_veiculo: string | null
          centro_custo: string | null
          classificacao: string | null
          classificacao_veiculo: string | null
          cnpj_fornecedor: string | null
          controle_interno: string | null
          cooperativa: string | null
          corretora_id: string | null
          cpf_cnpj_cliente: string | null
          created_at: string | null
          custo: number | null
          dados_extras: Json | null
          data_cadastro: string | null
          data_evento: string | null
          data_nota_fiscal: string | null
          data_pagamento: string | null
          data_vencimento: string | null
          data_vencimento_original: string | null
          descricao: string | null
          forma_pagamento: string | null
          fornecedor: string | null
          id: string | null
          importacao_id: string | null
          impostos: number | null
          juros: number | null
          mes_referente: string | null
          modelo_veiculo: string | null
          motivo_evento: string | null
          multa: number | null
          nome_fantasia_fornecedor: string | null
          nota_fiscal: string | null
          operacao: string | null
          origem_importacao: string | null
          placa: string | null
          placa_terceiro_evento: string | null
          protocolo_evento: string | null
          quantidade_parcela: number | null
          regional: string | null
          regional_evento: string | null
          situacao: string | null
          situacao_pagamento: string | null
          status: string | null
          sub_operacao: string | null
          terceiro_evento: string | null
          tipo_evento: string | null
          tipo_veiculo: string | null
          valor: number | null
          valor_pagamento: number | null
          valor_total_lancamento: number | null
          veiculo_evento: string | null
          veiculo_lancamento: string | null
          voluntario: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "mgf_dados_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "mgf_importacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mgf_importacoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
      sga_eventos_ativos: {
        Row: {
          analista_responsavel: string | null
          ano_fabricacao: number | null
          associado_estado: string | null
          categoria_veiculo: string | null
          classificacao: string | null
          cooperativa: string | null
          corretora_id: string | null
          created_at: string | null
          custo_evento: number | null
          data_alteracao: string | null
          data_cadastro_evento: string | null
          data_cadastro_item: string | null
          data_conclusao: string | null
          data_evento: string | null
          data_previsao_entrega: string | null
          data_ultima_alteracao_situacao: string | null
          data_ultima_descricao_interna: string | null
          envolvimento: string | null
          envolvimento_terceiro: string | null
          evento_cidade: string | null
          evento_estado: string | null
          evento_logradouro: string | null
          id: string | null
          importacao_id: string | null
          modelo_veiculo: string | null
          modelo_veiculo_terceiro: string | null
          motivo_evento: string | null
          numero_bo: string | null
          observacoes: string | null
          origem_importacao: string | null
          participacao: number | null
          passivel_ressarcimento: string | null
          placa: string | null
          placa_terceiro: string | null
          previsao_valor_reparo: number | null
          protocolo: string | null
          regional: string | null
          regional_veiculo: string | null
          situacao_analise_evento: string | null
          situacao_evento: string | null
          solicitou_carro_reserva: string | null
          tipo_evento: string | null
          tipo_veiculo_terceiro: string | null
          ultima_descricao_bo: string | null
          ultima_descricao_interna: string | null
          usuario_alteracao: string | null
          valor_mao_de_obra: number | null
          valor_protegido_veiculo: number | null
          valor_reparo: number | null
          voluntario: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "sga_eventos_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "sga_importacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sga_importacoes_corretora_id_fkey"
            columns: ["corretora_id"]
            isOneToOne: false
            referencedRelation: "corretoras"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _eventos_janela: {
        Args: {
          p_atualizar: boolean
          p_base: string
          p_fim: string
          p_imp: string
          p_ini: string
          p_tok: string
        }
        Returns: number[]
      }
      _processar_fila_sync: { Args: Record<PropertyKey, never>; Returns: Json }
      administrativo_can_view_profile: {
        Args: { target_profile_id: string; viewer_id: string }
        Returns: boolean
      }
      agendar_importacao_hinova_async:
        | {
            Args: { p_corretora_id: string; p_modulo: string }
            Returns: string
          }
        | {
            Args: {
              p_corretora_id: string
              p_execucao_id: string
              p_modulo: string
            }
            Returns: string
          }
      agregar_estudo_base: {
        Args: { p_corretora_id: string; p_data_referencia?: string }
        Returns: Json
      }
      agregar_estudo_base_todas: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      assinar_contrato_publico: {
        Args: {
          p_assinatura_id: string
          p_assinatura_url: string
          p_hash_documento?: string
          p_ip?: string
          p_latitude?: number
          p_link_token: string
          p_longitude?: number
          p_user_agent?: string
        }
        Returns: Json
      }
      atualizar_anexos_ouvidoria_publico: {
        Args: {
          p_anexos_urls: string[]
          p_protocolo: string
          p_registro_id: string
        }
        Returns: boolean
      }
      atualizar_vistoria_publica: {
        Args: { p_payload: Json; p_token: string }
        Returns: Json
      }
      backfill_pid_faturamento_worker: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      bi_status_alimentacao: { Args: { p_corretora_id: string }; Returns: Json }
      bug_report_adiar: { Args: { p_id: string }; Returns: Json }
      bug_report_aprovar: {
        Args: { p_id: string; p_instrucao?: string }
        Returns: Json
      }
      bug_report_marcar_corrigido: { Args: { p_id: string }; Returns: Json }
      bug_report_marcar_visto: {
        Args: { p_id: string; p_tipo: string }
        Returns: Json
      }
      bug_report_validar: {
        Args: { p_comentario?: string; p_id: string; p_ok: boolean }
        Returns: Json
      }
      bug_reports_avisos: { Args: Record<PropertyKey, never>; Returns: Json }
      calcular_dashboard_cobranca: {
        Args: {
          p_cooperativa?: string
          p_criterio?: string
          p_dia_vencimento?: number
          p_importacao_ids: string[]
          p_mes_referencia?: string
          p_regional?: string
          p_situacao?: string
          p_tipos?: string[]
        }
        Returns: Json
      }
      calcular_dashboard_estudo_base: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_faixa_max?: number
          p_faixa_min?: number
          p_montadora?: string
          p_regional?: string
          p_situacao?: string[]
        }
        Returns: Json
      }
      calcular_dashboard_eventos: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_regional?: string
          p_status?: string
          p_tipo_veiculo?: string
        }
        Returns: Json
      }
      calcular_dashboard_mgf: {
        Args: {
          p_base_data?: string
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_forma_pagamento?: string
          p_operacao?: string
          p_operacoes?: string[]
          p_regional?: string
          p_situacao?: string
          p_situacoes?: string[]
          p_sub_operacao?: string
          p_sub_operacoes?: string[]
          p_tipo_veiculo?: string
        }
        Returns: Json
      }
      calcular_kpis_cobranca_sga:
        | {
            Args: {
              p_cooperativa?: string
              p_importacao_ids: string[]
              p_mes_referencia?: string
              p_regional?: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_cooperativa?: string
              p_importacao_ids: string[]
              p_mes_referencia?: string
              p_regional?: string
              p_somente_vencidos?: boolean
            }
            Returns: Json
          }
      calcular_mapa_estudo_base: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_faixa_max?: number
          p_faixa_min?: number
          p_montadora?: string
          p_regional?: string
          p_situacao?: string[]
        }
        Returns: Json
      }
      calcular_mapa_eventos: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_regional?: string
          p_status?: string
          p_tipo_veiculo?: string
        }
        Returns: Json
      }
      calcular_relatorio_eventos_mgf: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_forma_pagamento?: string
          p_operacao?: string
          p_page?: number
          p_page_size?: number
          p_regional?: string
          p_search?: string
          p_situacao?: string
          p_sub_operacao?: string
          p_tipo_veiculo?: string
        }
        Returns: Json
      }
      calcular_resumo_cobranca:
        | {
            Args: { p_importacao_ids: string[]; p_mes_referencia?: string }
            Returns: Json
          }
        | {
            Args: {
              p_importacao_ids: string[]
              p_mes_referencia: string
              p_somente_vencidos?: boolean
              p_tipos?: string[]
            }
            Returns: Json
          }
      calcular_sinistralidade: {
        Args: { p_corretora_id: string }
        Returns: Json
      }
      calcular_sinistralidade_volume: {
        Args: { p_corretora_id: string }
        Returns: Json
      }
      can_manage_gestao: { Args: { _user_id: string }; Returns: boolean }
      can_send_email: { Args: { provider_name: string }; Returns: boolean }
      can_view_profile: {
        Args: { target_profile_id: string; viewer_id: string }
        Returns: boolean
      }
      cancelamentos_periodo: {
        Args: { p_corretora_id: string; p_fim: string; p_inicio: string }
        Returns: Json
      }
      capturar_snapshot_veiculos: { Args: { p_data?: string }; Returns: Json }
      claim_next_backfill_job: {
        Args: { _corretora_id?: string }
        Returns: {
          concluido_em: string | null
          corretora_id: string
          created_at: string
          created_by: string | null
          data_fim: string
          data_inicio: string
          erro: string | null
          execucao_id: string | null
          github_run_id: string | null
          github_run_url: string | null
          id: string
          iniciado_em: string | null
          modulo: string
          progresso: number
          registros_importados: number | null
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "backfill_jobs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      comercial_cadeia: {
        Args: { _owner: string }
        Returns: Record<string, unknown>
      }
      comercial_diff: {
        Args: { _antes: Json; _depois: Json }
        Returns: Record<string, unknown>
      }
      comercial_dono: { Args: { _vendedor_id: string }; Returns: string }
      comercial_em_rotina: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      comercial_flag_visao_geral: { Args: { _uid: string }; Returns: boolean }
      comercial_funil_publico: {
        Args: { p_funil_slug: string; p_vendedor_codigo?: string }
        Returns: Json
      }
      comercial_lead_fechado: { Args: { _etapa_id: string }; Returns: boolean }
      comercial_lembretes_diarios: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      comercial_lideres_de: { Args: { _uid: string }; Returns: string[] }
      comercial_meu_acesso: { Args: Record<PropertyKey, never>; Returns: Json }
      comercial_moeda: { Args: { _v: string }; Returns: number }
      comercial_nivel: { Args: { _uid: string }; Returns: string }
      comercial_no_alcance: {
        Args: { _owner: string; _viewer: string }
        Returns: boolean
      }
      comercial_nomes_usuarios: {
        Args: { _ids: string[] }
        Returns: {
          id: string
          nome: string
        }[]
      }
      comercial_notificar: {
        Args: {
          _entidade: string
          _entidade_id: string
          _para: string
          _texto: string
          _tipo: string
          _titulo: string
        }
        Returns: undefined
      }
      comercial_pode_editar: {
        Args: { _vendedor_id: string; _viewer: string }
        Returns: boolean
      }
      comercial_pode_ver: {
        Args: {
          _fechado: boolean
          _gerente_id: string
          _lider_id: string
          _vendedor_id: string
          _viewer: string
        }
        Returns: boolean
      }
      comercial_recalcular_cadeia_aberta: {
        Args: { _owner: string }
        Returns: undefined
      }
      comercial_registrar_lead_publico: {
        Args: {
          p_associacao: string
          p_cargo: string
          p_funil_slug: string
          p_indicacao_externa: boolean
          p_indicador_nome: string
          p_nome: string
          p_produto: string
          p_vendedor_codigo: string
          p_whatsapp: string
        }
        Returns: boolean
      }
      comercial_registrar_passo: {
        Args: {
          p_dados?: Json
          p_etapa: string
          p_evento?: Json
          p_followup?: string
          p_lead: string
          p_motivo?: string
          p_reuniao?: string
          p_tipo: string
        }
        Returns: string
      }
      comercial_ve_todos_leads: { Args: { _uid: string }; Returns: boolean }
      comercial_vendedor_do_lead: {
        Args: { _lead_id: string }
        Returns: string
      }
      consultar_hinova: {
        Args: { p_cpf?: string; p_nome?: string; p_placa?: string }
        Returns: Json
      }
      contar_veiculos_zero_km: {
        Args: { p_corretora_id: string; p_mes_referencia?: string }
        Returns: Json
      }
      criar_ouvidoria_registro_publico: {
        Args: {
          p_anonimo: boolean
          p_canal_retorno: string
          p_corretora_id: string
          p_cpf: string
          p_descricao: string
          p_email: string
          p_nome: string
          p_placa_veiculo: string
          p_prioridade: string
          p_telefone: string
          p_tipo: string
        }
        Returns: {
          id: string
          protocolo: string
        }[]
      }
      derivar_complementares_worker: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      derivar_indicadores: {
        Args: { p_corretora_id: string; p_meses?: number }
        Returns: Json
      }
      derivar_indicadores_complementares: {
        Args: { p_corretora_id: string; p_meses?: number }
        Returns: Json
      }
      derivar_movimentacao_base: {
        Args: { p_corretora_id?: string }
        Returns: Json
      }
      detectar_boletos_duplicados: {
        Args: { p_importacao_ids: string[]; p_mes_referencia?: string }
        Returns: Json
      }
      eh_equipe_interna: { Args: { _uid: string }; Returns: boolean }
      eh_veiculo_ativo: { Args: { p_situacao: string }; Returns: boolean }
      enfileirar_base_diaria: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      enfileirar_sync_diario: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      enfileirar_sync_modulos: { Args: { p_modulos: string[] }; Returns: Json }
      enqueue_recurrent_backfills: {
        Args: Record<PropertyKey, never>
        Returns: {
          corretora_id: string
          data_alvo: string
          job_id: string
          modulo: string
        }[]
      }
      enriquecer_cobranca_com_cadastro:
        | { Args: { p_corretora_id: string }; Returns: Json }
        | {
            Args: { p_corretora_id: string; p_fim?: string; p_ini?: string }
            Returns: Json
          }
      enriquecer_cobranca_worker: { Args: { p_batch?: number }; Returns: Json }
      enriquecer_mgf_eventos: {
        Args: { p_corretora_id: string }
        Returns: Json
      }
      enviar_push_onesignal: {
        Args: {
          p_cidades?: string[]
          p_corretora_ids?: string[]
          p_estados?: string[]
          p_imagem_url?: string
          p_mensagem: string
          p_segmento?: string
          p_send_after?: string
          p_tipos?: string[]
          p_titulo: string
          p_url?: string
        }
        Returns: Json
      }
      excluir_corretoras_worker: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      executar_importacao_hinova_bg: {
        Args: {
          p_corretora_id: string
          p_execucao_id: string
          p_modulo: string
        }
        Returns: undefined
      }
      extract_hinova_mgf_array: { Args: { p_payload: Json }; Returns: Json }
      generate_contrato_numero: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_lancamento_numero: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_contrato_publico_por_token: {
        Args: { p_link_token: string }
        Returns: Json
      }
      get_dashboard_cobranca_cached: {
        Args: {
          p_cooperativa?: string
          p_criterio?: string
          p_dia_vencimento?: number
          p_force_refresh?: boolean
          p_importacao_ids: string[]
          p_max_age_minutes?: number
          p_mes_referencia?: string
          p_regional?: string
          p_situacao?: string
          p_tipos?: string[]
        }
        Returns: Json
      }
      get_dashboard_estudo_base_cached: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_faixa_max?: number
          p_faixa_min?: number
          p_force_refresh?: boolean
          p_montadora?: string
          p_regional?: string
          p_situacao?: string[]
        }
        Returns: Json
      }
      get_dashboard_eventos_cached: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_force_refresh?: boolean
          p_max_age_minutes?: number
          p_regional?: string
          p_status?: string
          p_tipo_veiculo?: string
        }
        Returns: Json
      }
      get_dashboard_filter_options: {
        Args: { p_importacao_ids: string[] }
        Returns: Json
      }
      get_dashboard_mgf_cached: {
        Args: {
          p_base_data?: string
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_force_refresh?: boolean
          p_forma_pagamento?: string
          p_max_age_minutes?: number
          p_operacao?: string
          p_operacoes?: string[]
          p_regional?: string
          p_situacao?: string
          p_situacoes?: string[]
          p_sub_operacao?: string
          p_sub_operacoes?: string[]
          p_tipo_veiculo?: string
        }
        Returns: Json
      }
      get_estudo_base_filter_options: {
        Args: { p_corretora_id: string }
        Returns: Json
      }
      get_eventos_filter_options: {
        Args: { p_corretora_id: string; p_status?: string }
        Returns: Json
      }
      get_mapa_estudo_base_cached: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_faixa_max?: number
          p_faixa_min?: number
          p_force_refresh?: boolean
          p_montadora?: string
          p_regional?: string
          p_situacao?: string[]
        }
        Returns: Json
      }
      get_mapa_eventos_cached: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_force_refresh?: boolean
          p_max_age_minutes?: number
          p_regional?: string
          p_status?: string
          p_tipo_veiculo?: string
        }
        Returns: Json
      }
      get_mgf_filter_options: {
        Args: { p_corretora_id: string }
        Returns: Json
      }
      get_public_ouvidoria_corretora: {
        Args: { p_slug_or_id: string }
        Returns: {
          id: string
          logo_url: string
          nome: string
        }[]
      }
      get_push_app_id: { Args: Record<PropertyKey, never>; Returns: string }
      get_push_web_config: { Args: Record<PropertyKey, never>; Returns: Json }
      get_user_corretora_id: { Args: { _user_id: string }; Returns: string }
      get_user_lider_id: { Args: { _user_id: string }; Returns: string }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_vistoria_publica: { Args: { p_token: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hinova_dateiso: { Args: { t: string }; Returns: string }
      hinova_jsonb: { Args: { p_text: string }; Returns: Json }
      hinova_num: { Args: { t: string }; Returns: number }
      importar_base_api: { Args: { p_corretora_id: string }; Returns: Json }
      importar_base_api_todas: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      importar_cobranca_api: { Args: { p_corretora_id: string }; Returns: Json }
      importar_cobranca_recente_api: {
        Args: { p_corretora_id: string }
        Returns: Json
      }
      importar_eventos_api:
        | { Args: { p_corretora_id: string }; Returns: Json }
        | {
            Args: { p_corretora_id: string; p_desde?: string; p_full?: boolean }
            Returns: Json
          }
      importar_mgf_api: { Args: { p_corretora_id: string }; Returns: Json }
      importar_mgf_api_periodo: {
        Args: {
          p_corretora_id: string
          p_fim: string
          p_inicio: string
          p_max_paginas?: number
        }
        Returns: Json
      }
      importar_tudo_api_todas: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      is_equipe_interna: { Args: { _user_id: string }; Returns: boolean }
      jsonb_object_keys_count: { Args: { j: Json }; Returns: number }
      kpis_cobranca_sga: {
        Args: { p_corretora_id: string; p_mes_referencia?: string }
        Returns: Json
      }
      link_bio_registrar_clique: {
        Args: { p_item_id: string }
        Returns: undefined
      }
      link_bio_registrar_visita: {
        Args: { p_slug: string }
        Returns: undefined
      }
      listar_cobranca_boletos_dedup: {
        Args: {
          p_cooperativa?: string
          p_data_pagamento_ate?: string
          p_data_pagamento_de?: string
          p_data_vencimento_ate?: string
          p_data_vencimento_de?: string
          p_dia_vencimento?: number
          p_importacao_ids: string[]
          p_limit?: number
          p_mes_referencia?: string
          p_offset?: number
          p_placas?: string
          p_regional?: string
          p_search?: string
          p_situacao?: string
          p_sort_col?: string
          p_sort_dir?: string
          p_tipos?: string[]
          p_voluntario?: string
        }
        Returns: Json
      }
      listar_estudo_base_paginado: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_faixa_max?: number
          p_faixa_min?: number
          p_montadora?: string
          p_page?: number
          p_page_size?: number
          p_regional?: string
          p_search?: string
          p_situacao?: string[]
        }
        Returns: Json
      }
      listar_eventos_paginado: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_filter_estado?: string
          p_filter_motivo?: string
          p_filter_situacao?: string
          p_page?: number
          p_page_size?: number
          p_regional?: string
          p_search?: string
          p_sort_dir?: string
          p_sort_field?: string
          p_status?: string
          p_tipo_veiculo?: string
        }
        Returns: Json
      }
      listar_eventos_por_filtro: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_filter_type?: string
          p_filter_value?: string
          p_limit?: number
          p_regional?: string
          p_search?: string
          p_status?: string
          p_tipo_veiculo?: string
        }
        Returns: Json
      }
      listar_mgf_paginado: {
        Args: {
          p_base_data?: string
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_forma_pagamento?: string
          p_operacao?: string
          p_operacoes?: string[]
          p_page?: number
          p_page_size?: number
          p_periodo_custom_fim?: string
          p_periodo_custom_inicio?: string
          p_periodo_dias?: number
          p_regional?: string
          p_search?: string
          p_situacao?: string
          p_situacoes?: string[]
          p_status_a_vencer?: boolean
          p_status_inativo?: boolean
          p_status_pago?: boolean
          p_status_vencido?: boolean
          p_sub_operacao?: string
          p_sub_operacoes?: string[]
          p_tipo_veiculo?: string
          t_centro_custo?: string
          t_data_pagamento_fim?: string
          t_data_pagamento_inicio?: string
          t_fornecedor?: string
          t_operacao?: string
          t_placa_evento?: string
          t_sub_operacao?: string
        }
        Returns: Json
      }
      listar_mgf_por_filtro: {
        Args: {
          p_cooperativa?: string
          p_corretora_id: string
          p_data_fim?: string
          p_data_inicio?: string
          p_filter_field?: string
          p_filter_value?: string
          p_forma_pagamento?: string
          p_limit?: number
          p_operacao?: string
          p_regional?: string
          p_situacao?: string
          p_sub_operacao?: string
          p_tipo_veiculo?: string
        }
        Returns: Json
      }
      listar_push_assinantes: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      listar_tipos_boleto: {
        Args: { p_corretora_id: string; p_desde?: string }
        Returns: {
          descricao: string
          grupo: string
          ordem: number
          qtd: number
          tipo: string
        }[]
      }
      marcar_git_fallback_desativado: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      meeting_pode_ver_sala: {
        Args: { _room_id: string; _uid: string }
        Returns: boolean
      }
      mercado_norm: { Args: { _t: string }; Returns: string }
      mercado_radar_buscar: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      mercado_radar_links_assinaturas: {
        Args: Record<PropertyKey, never>
        Returns: {
          gid: string
          id: string
          sg: string
          ts: number
        }[]
      }
      mercado_radar_links_pedir: {
        Args: { p_limite?: number }
        Returns: number
      }
      mercado_radar_processar: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      mercado_radar_relevante: {
        Args: { _alvo: string; _fonte: string }
        Returns: boolean
      }
      mercado_radar_ultima_coleta: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      mercado_txt: { Args: { _t: string }; Returns: string }
      ouvidoria_rate_limit_ok: {
        Args: { p_corretora_id: string }
        Returns: boolean
      }
      painel_admin: { Args: { _uid: string }; Returns: boolean }
      pode_ver_corretora: { Args: { _corretora_id: string }; Returns: boolean }
      pode_ver_modelos_contrato: { Args: { _uid: string }; Returns: boolean }
      processar_backfill_cobranca: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      processar_base_api: {
        Args: { p_corretora_id: string; p_orcamento_seg?: number }
        Returns: Json
      }
      processar_base_api_worker: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      radar_campanha_metricas: { Args: { _campanha: string }; Returns: Json }
      radar_comunicados_publicos: {
        Args: { p_limite?: number }
        Returns: {
          created_at: string
          id: string
          imagem_url: string
          link: string
          mensagem: string
          titulo: string
        }[]
      }
      radar_visitas_resumo: { Args: { _dias?: number }; Returns: Json }
      reabrir_backfill_historico_lote: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      reabrir_sync_atrasado: { Args: Record<PropertyKey, never>; Returns: Json }
      relatorio_analises_sinistro: {
        Args: {
          p_corretora_id?: string
          p_desde?: string
          p_tipo_sinistro?: string
        }
        Returns: Json
      }
      reset_email_rate_limits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      resumo_base_corretora:
        | { Args: { p_corretora_id: string }; Returns: Json }
        | {
            Args: { p_corretora_id: string; p_mes_referencia?: string }
            Returns: Json
          }
      set_detran_mg_senha: {
        Args: { p_corretora_id: string; p_senha: string }
        Returns: undefined
      }
      set_user_menu_position: {
        Args: { new_position: string }
        Returns: undefined
      }
      sga_proxima_data_inicio: {
        Args: { _corretora_id: string }
        Returns: string
      }
      solicitar_exclusao_corretora: {
        Args: { p_corretora_id: string }
        Returns: Json
      }
      status_backfill_cobranca: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      status_importacoes_corretora: {
        Args: { p_corretora_id: string }
        Returns: Json
      }
      trust_hash_evento: {
        Args: {
          _anterior: string
          _ator: string
          _dados: Json
          _descricao: string
          _documento: string
          _quando: string
          _tipo: string
          _versao: string
        }
        Returns: string
      }
      trust_pode_ver: {
        Args: { _documento_id: string; _uid: string }
        Returns: boolean
      }
      trust_verificar_cadeia: {
        Args: Record<PropertyKey, never>
        Returns: {
          ok: boolean
          primeiro_erro: number
          total: number
          ultimo_hash: string
        }[]
      }
      trust_verificar_documento: {
        Args: { _documento_id: string }
        Returns: boolean
      }
      uonisign_flag: {
        Args: { _subitem: string; _uid: string }
        Returns: boolean
      }
      uonisign_meu_nivel: { Args: Record<PropertyKey, never>; Returns: string }
      uonisign_nivel: { Args: { _uid: string }; Returns: string }
      uonisign_pode_ver: {
        Args: { _owner: string; _uid: string }
        Returns: boolean
      }
      uonisign_pode_ver_contrato: {
        Args: { _contrato_id: string; _uid: string }
        Returns: boolean
      }
      user_can_access_fluxo: {
        Args: { _fluxo_id: string; _require_edit?: boolean; _user_id: string }
        Returns: boolean
      }
      user_can_access_menu: {
        Args: { _menu_item: string; _require_edit?: boolean; _user_id: string }
        Returns: boolean
      }
      whatsapp_metricas: {
        Args: { p_corretora_id?: string; p_dias?: number }
        Returns: Json
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "lider"
        | "comercial"
        | "superintendente"
        | "administrativo"
        | "parceiro"
      priority_type: "Alta" | "Média" | "Baixa"
      status_type: "novo" | "andamento" | "aguardo" | "concluido"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "admin",
        "lider",
        "comercial",
        "superintendente",
        "administrativo",
        "parceiro",
      ],
      priority_type: ["Alta", "Média", "Baixa"],
      status_type: ["novo", "andamento", "aguardo", "concluido"],
    },
  },
} as const
