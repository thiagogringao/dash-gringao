'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { Cliente } from '@/types/cliente'
import { User, Save, X } from 'lucide-react'

interface ClienteFormModalProps {
  cliente: Cliente | null
  isOpen: boolean
  onClose: () => void
}

export function ClienteFormModal({ cliente, isOpen, onClose }: ClienteFormModalProps) {
  const [formData, setFormData] = useState<Partial<Cliente>>(
    cliente || {
      NOME: '',
      ATIVO: true,
      CATEGORIA: 'REGULAR'
    }
  )
  const [loading, setLoading] = useState(false)

  const isEdit = !!cliente

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // TODO: Implementar criação/edição
      console.log('Salvar cliente:', formData)
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simular API
      onClose()
    } catch (error) {
      console.error('Erro ao salvar cliente:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: keyof Cliente, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {isEdit ? 'Editar Cliente' : 'Novo Cliente'}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? 'Altere as informações do cliente' : 'Preencha os dados do novo cliente'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informações básicas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="nome">Nome *</Label>
              <Input
                id="nome"
                value={formData.NOME || ''}
                onChange={(e) => handleChange('NOME', e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="nomeFantasia">Nome Fantasia</Label>
              <Input
                id="nomeFantasia"
                value={formData.NOME_FANTASIA || ''}
                onChange={(e) => handleChange('NOME_FANTASIA', e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="cpfCnpj">CPF/CNPJ</Label>
              <Input
                id="cpfCnpj"
                value={formData.CPF_CNPJ || ''}
                onChange={(e) => handleChange('CPF_CNPJ', e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="rgIe">RG/IE</Label>
              <Input
                id="rgIe"
                value={formData.RG_IE || ''}
                onChange={(e) => handleChange('RG_IE', e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="telefone">Telefone</Label>
              <Input
                id="telefone"
                value={formData.TELEFONE || ''}
                onChange={(e) => handleChange('TELEFONE', e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="celular">Celular</Label>
              <Input
                id="celular"
                value={formData.CELULAR || ''}
                onChange={(e) => handleChange('CELULAR', e.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.EMAIL || ''}
                onChange={(e) => handleChange('EMAIL', e.target.value)}
              />
            </div>
          </div>

          {/* Endereço */}
          <div>
            <h3 className="font-semibold mb-3">Endereço</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="endereco">Endereço</Label>
                <Input
                  id="endereco"
                  value={formData.ENDERECO || ''}
                  onChange={(e) => handleChange('ENDERECO', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="numero">Número</Label>
                <Input
                  id="numero"
                  value={formData.NUMERO || ''}
                  onChange={(e) => handleChange('NUMERO', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="bairro">Bairro</Label>
                <Input
                  id="bairro"
                  value={formData.BAIRRO || ''}
                  onChange={(e) => handleChange('BAIRRO', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="cidade">Cidade</Label>
                <Input
                  id="cidade"
                  value={formData.CIDADE || ''}
                  onChange={(e) => handleChange('CIDADE', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="uf">UF</Label>
                <Select
                  value={formData.UF || ''}
                  onValueChange={(value) => handleChange('UF', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SP">São Paulo</SelectItem>
                    <SelectItem value="RJ">Rio de Janeiro</SelectItem>
                    <SelectItem value="MG">Minas Gerais</SelectItem>
                    {/* TODO: Adicionar todos os estados */}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="cep">CEP</Label>
                <Input
                  id="cep"
                  value={formData.CEP || ''}
                  onChange={(e) => handleChange('CEP', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Status e Categoria */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="categoria">Categoria</Label>
              <Select
                value={formData.CATEGORIA || ''}
                onValueChange={(value) => handleChange('CATEGORIA', value as Cliente['CATEGORIA'])}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="VIP">VIP</SelectItem>
                  <SelectItem value="REGULAR">Regular</SelectItem>
                  <SelectItem value="OCASIONAL">Ocasional</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="ativo"
                checked={formData.ATIVO !== false}
                onCheckedChange={(checked) => handleChange('ATIVO', checked)}
              />
              <Label htmlFor="ativo">Cliente ativo</Label>
            </div>
          </div>

          {/* Observações */}
          <div>
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              value={formData.OBSERVACOES || ''}
              onChange={(e) => handleChange('OBSERVACOES', e.target.value)}
              rows={3}
            />
          </div>

          {/* Botões */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Salvando...' : isEdit ? 'Salvar Alterações' : 'Criar Cliente'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}