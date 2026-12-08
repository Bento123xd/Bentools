--[[
	BURACO NEGRO CLICKER - Config
	Tipo: ModuleScript
	Onde colocar: ReplicatedStorage  (nome exato: Config)

	Aqui você muda preços, pets, chances e multiplicadores sem mexer no resto.
]]

local Config = {}

-- ===== GERAL =====
Config.CurrencyName = "Massa"
Config.ClickBase = 1 -- quanto cada clique dá antes dos bônus
Config.MaxClicksPerSecond = 20 -- anti-trapaça (auto clicker de fora)
Config.AutoClickInterval = 0.2 -- auto clicker do jogo: 5 cliques/seg
Config.MaxEquipped = 4
Config.MaxInventory = 100

-- ===== REBIRTH =====
Config.Rebirth = {
	BaseCost = 10000, -- custo do 1º rebirth
	CostMultiplier = 5, -- cada rebirth custa 5x mais que o anterior
	BonusPerRebirth = 0.5, -- +50% de massa por rebirth
}

-- ===== GAMEPASSES =====
-- Crie os gamepasses no site do Roblox (Creator Hub) e cole os IDs aqui.
-- 0 = desativado. O Auto Clicker com ID 0 fica GRÁTIS para todo mundo.
Config.Gamepasses = {
	DoubleMass = 0, -- 2x Massa
	SuperLuck = 0, -- 2x chance de Dourado / Arco-íris / Matéria Escura
	AutoClicker = 0, -- Auto clique
}

-- ===== VARIANTES =====
-- Ordem: da MAIS RARA para a menos rara. Cada pet sorteado rola uma variante.
Config.Variants = {
	{
		Id = "DarkMatter",
		Name = "Matéria Escura",
		Icon = "🕳️",
		Chance = 1 / 10000,
		Mult = 100,
		Color = Color3.fromRGB(170, 0, 255),
		Announce = true, -- avisa o servidor inteiro
	},
	{
		Id = "Rainbow",
		Name = "Arco-íris",
		Icon = "🌈",
		Chance = 1 / 500,
		Mult = 10,
		Color = Color3.fromRGB(255, 0, 128),
		Rainbow = true,
	},
	{
		Id = "Golden",
		Name = "Dourado",
		Icon = "✨",
		Chance = 1 / 50,
		Mult = 3,
		Color = Color3.fromRGB(255, 200, 40),
	},
}

Config.NormalVariant = {
	Id = "Normal",
	Name = "Normal",
	Icon = "",
	Chance = 1,
	Mult = 1,
	Color = Color3.fromRGB(255, 255, 255),
}

-- ===== OVOS E PETS =====
-- Weight = peso do sorteio (aqui os pesos somam 100, então é igual à %).
-- 0.01 de 100 = 1 em 10.000.  Mult = bônus que o pet dá por clique.
Config.Eggs = {
	{
		Id = "Nebula",
		Name = "Ovo Nebulosa",
		Price = 50,
		Color = Color3.fromRGB(120, 90, 255),
		Pets = {
			{ Name = "Poeira Estelar", Weight = 60, Mult = 0.5, Color = Color3.fromRGB(200, 200, 255) },
			{ Name = "Cometinha", Weight = 30, Mult = 1, Color = Color3.fromRGB(100, 200, 255) },
			{ Name = "Meteoro Bravo", Weight = 9.99, Mult = 2.5, Color = Color3.fromRGB(255, 120, 60) },
			{ Name = "Mini Singularidade", Weight = 0.01, Mult = 50, Color = Color3.fromRGB(20, 0, 40), Secret = true },
		},
	},
	{
		Id = "Supernova",
		Name = "Ovo Supernova",
		Price = 5000,
		Color = Color3.fromRGB(255, 140, 40),
		Pets = {
			{ Name = "Estrela Anã", Weight = 60, Mult = 5, Color = Color3.fromRGB(255, 230, 120) },
			{ Name = "Pulsar", Weight = 30, Mult = 10, Color = Color3.fromRGB(80, 255, 220) },
			{ Name = "Quasar", Weight = 9.99, Mult = 25, Color = Color3.fromRGB(255, 80, 200) },
			{ Name = "Supernova Ancestral", Weight = 0.01, Mult = 500, Color = Color3.fromRGB(255, 60, 0), Secret = true },
		},
	},
	{
		Id = "BlackHole",
		Name = "Ovo Buraco Negro",
		Price = 1000000,
		Color = Color3.fromRGB(40, 0, 80),
		Pets = {
			{ Name = "Horizonte de Eventos", Weight = 60, Mult = 50, Color = Color3.fromRGB(150, 60, 255) },
			{ Name = "Espaguetificador", Weight = 30, Mult = 120, Color = Color3.fromRGB(255, 100, 150) },
			{ Name = "Buraco de Minhoca", Weight = 9.99, Mult = 300, Color = Color3.fromRGB(0, 255, 180) },
			{ Name = "Devorador de Galáxias", Weight = 0.01, Mult = 10000, Color = Color3.fromRGB(10, 0, 20), Secret = true },
		},
	},
}

-- ===================================================================
-- Funções de ajuda (não precisa mexer daqui pra baixo)
-- ===================================================================

function Config.GetEgg(eggId)
	for _, egg in ipairs(Config.Eggs) do
		if egg.Id == eggId then
			return egg
		end
	end
	return nil
end

function Config.GetPet(eggId, petName)
	local egg = Config.GetEgg(eggId)
	if not egg then
		return nil
	end
	for _, pet in ipairs(egg.Pets) do
		if pet.Name == petName then
			return pet
		end
	end
	return nil
end

function Config.GetVariant(variantId)
	if variantId == "Normal" then
		return Config.NormalVariant
	end
	for _, v in ipairs(Config.Variants) do
		if v.Id == variantId then
			return v
		end
	end
	return nil
end

-- Bônus total de um pet já com a variante
function Config.GetPetMultiplier(pet)
	local info = Config.GetPet(pet.Egg, pet.Name)
	local variant = Config.GetVariant(pet.Variant)
	if not info or not variant then
		return 0
	end
	return info.Mult * variant.Mult
end

function Config.GetPetColor(pet)
	local info = Config.GetPet(pet.Egg, pet.Name)
	local variant = Config.GetVariant(pet.Variant)
	if variant and variant.Id ~= "Normal" then
		return variant.Color
	end
	return info and info.Color or Color3.new(1, 1, 1)
end

function Config.PetDisplayName(pet)
	local variant = Config.GetVariant(pet.Variant)
	if variant and variant.Id ~= "Normal" then
		return variant.Name .. " " .. pet.Name
	end
	return pet.Name
end

function Config.GetRebirthCost(rebirths)
	return Config.Rebirth.BaseCost * (Config.Rebirth.CostMultiplier ^ rebirths)
end

local SUFFIXES = { "", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc" }

-- 1500 -> "1.5K", 2300000 -> "2.3M"
function Config.FormatNumber(n)
	n = tonumber(n) or 0
	if n < 1000 then
		if n == math.floor(n) then
			return tostring(math.floor(n))
		end
		return string.format("%.1f", n)
	end
	local i = 1
	while n >= 1000 and i < #SUFFIXES do
		n = n / 1000
		i += 1
	end
	local text = string.format("%.2f", n)
	text = text:gsub("%.?0+$", "")
	return text .. SUFFIXES[i]
end

-- 10000 -> "10.000"
function Config.FormatInt(n)
	local s = tostring(math.floor(n))
	local result = s:reverse():gsub("(%d%d%d)", "%1."):reverse()
	if result:sub(1, 1) == "." then
		result = result:sub(2)
	end
	return result
end

-- Texto de chance: "60%", "9.99%" ou "1 em 10.000"
function Config.ChanceText(probability)
	if probability >= 0.05 then
		local text = string.format("%.2f", probability * 100):gsub("%.?0+$", "")
		return text .. "%"
	end
	return "1 em " .. Config.FormatInt(math.floor(1 / probability + 0.5))
end

return Config
